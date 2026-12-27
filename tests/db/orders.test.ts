/** Real PostgreSQL ilə yoxlama. Öz məhsulunu yaradır və sonda silir: npm run test:db */
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { requestOtp, verifyOtp } from "../../src/features/auth/otp";
import { cancelExpiredOrders, cancelUnpaidOrder, CheckoutError, createOrder } from "../../src/features/orders/service";
import { buildMockWebhook, mockGateway } from "../../src/features/payments/mock-gateway";
import { handlePaymentEvent, startPayment } from "../../src/features/payments/service";
import { db } from "../../src/lib/db";

const tag = `test-${randomUUID().slice(0, 8)}`;
const phone = `+99499${String(Date.now()).slice(-7)}`;
let variantId = "";
let productId = "";
let regionId = "";
const PRICE = 1000;
const FEE = 300;

before(async () => {
  regionId = (await db.region.findUniqueOrThrow({ where: { slug: "baki-nesimi" } })).id;
  const category = await db.category.findFirstOrThrow({ where: { parentId: { not: null } } });
  const product = await db.product.create({
    data: { slug: tag, name: tag, description: tag, categoryId: category.id, status: "ACTIVE", minPrice: PRICE, inStock: true, variants: { create: { sku: tag, price: PRICE, stock: 5 } } },
    include: { variants: true },
  });
  productId = product.id;
  variantId = product.variants[0]!.id;
});

after(async () => {
  const orders = { items: { some: { sku: tag } } };
  await db.paymentEvent.deleteMany({ where: { payment: { order: orders } } });
  await db.payment.deleteMany({ where: { order: orders } });
  await db.order.deleteMany({ where: orders });
  await db.product.delete({ where: { id: productId } });
  await db.cart.deleteMany({ where: { guestToken: { startsWith: tag } } });
  await db.otpCode.deleteMany({ where: { phone } });
  await db.$disconnect();
});

const setStock = (stock: number) => db.productVariant.update({ where: { id: variantId }, data: { stock } });
const getStock = async () => (await db.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock;
const newCart = async (quantity: number) =>
  (await db.cart.create({ data: { guestToken: `${tag}-${randomUUID()}`, items: { create: { variantId, quantity } } } })).id;

const input = (cartId: string, quantity: number, extra: object = {}) => ({
  cartId, userId: null, idempotencyKey: randomUUID(), expectedTotal: PRICE * quantity + FEE,
  customerName: "Test", customerPhone: phone, regionId, settlement: null, street: "Test", building: "1", apartment: null, landmark: null, note: null,
  deliveryMethod: "STANDARD" as const, paymentMethod: "ONLINE_CARD" as const, ...extra,
});
const byToken = (accessToken: string) => db.order.findUniqueOrThrow({ where: { accessToken }, include: { payments: { orderBy: { createdAt: "asc" } }, history: true, items: true } });
const refOf = (url: string | null) => url!.split("/").at(-1)!;

function deliver(event: Parameters<typeof buildMockWebhook>[0]) {
  const { body, headers } = buildMockWebhook(event);
  const parsed = mockGateway.parseWebhook(body, new Headers(headers));
  assert.ok(parsed);
  return { parsed, send: () => handlePaymentEvent("MOCK", parsed) };
}

test("sifariş stoku azaldır və səbəti boşaldır", async () => {
  await setStock(5);
  const cartId = await newCart(2);
  const { accessToken } = await createOrder(input(cartId, 2));
  const order = await byToken(accessToken);
  assert.equal(order.total, 2300);
  assert.equal(order.regionName, "Bakı, Nəsimi");
  assert.equal(await getStock(), 3);
  assert.equal(await db.cartItem.count({ where: { cartId } }), 0);
  assert.equal((await db.stockMovement.findFirstOrThrow({ where: { orderId: order.id } })).quantity, -2);
});

test("son məhsulu eyni anda yalnız bir alıcı ala bilir", async () => {
  await setStock(1);
  const carts = await Promise.all(Array.from({ length: 5 }, () => newCart(1)));
  const results = await Promise.allSettled(carts.map((id) => createOrder(input(id, 1))));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const r of results) if (r.status === "rejected") assert.ok(r.reason instanceof CheckoutError, String(r.reason));
  assert.equal(await getStock(), 0);
  assert.equal((await db.product.findUniqueOrThrow({ where: { id: productId } })).inStock, false);
});

test("düyməyə iki dəfə basmaq bir sifariş yaradır", async () => {
  await setStock(5);
  const same = input(await newCart(1), 1);
  const results = await Promise.all([createOrder(same), createOrder(same), createOrder(same)]);
  assert.equal(new Set(results.map((r) => r.accessToken)).size, 1);
  assert.equal(await getStock(), 4);
});

test("qiymət dəyişibsə, heç nə yazılmır", async () => {
  await setStock(5);
  const cartId = await newCart(1);
  await assert.rejects(createOrder(input(cartId, 1, { expectedTotal: 1 })), CheckoutError);
  assert.equal(await getStock(), 5);
  assert.equal(await db.cartItem.count({ where: { cartId } }), 1);
});

test("regiona ekspress çatdırılma qəbul olunmur", async () => {
  const ordubad = await db.region.findUniqueOrThrow({ where: { slug: "ordubad" } });
  await assert.rejects(createOrder(input(await newCart(1), 1, { regionId: ordubad.id, deliveryMethod: "EXPRESS" })), CheckoutError);
});

test("ləğv stoku bir dəfə qaytarır", async () => {
  await setStock(5);
  const { accessToken } = await createOrder(input(await newCart(2), 2));
  const { id } = await byToken(accessToken);
  const results = await Promise.all([cancelUnpaidOrder(id, "test"), cancelUnpaidOrder(id, "test")]);
  assert.deepEqual(results.sort(), [false, true]);
  assert.equal(await getStock(), 5);
});

test("ödəniş: rədd, təkrar cəhd, təsdiq və təkrar webhook", async () => {
  await setStock(5);
  const { accessToken } = await createOrder(input(await newCart(1), 1));
  const first = refOf(await startPayment(accessToken));
  assert.equal(await deliver({ providerRef: first, status: "FAILED", amount: 1300, currency: "AZN" }).send(), "processed");

  const second = refOf(await startPayment(accessToken));
  assert.equal(await deliver({ providerRef: second, status: "PAID", amount: 1, currency: "AZN" }).send(), "amount_mismatch");
  const paid = deliver({ providerRef: second, status: "PAID", amount: 1300, currency: "AZN" });
  assert.deepEqual((await Promise.all([paid.send(), paid.send()])).sort(), ["duplicate", "processed"]);

  const order = await byToken(accessToken);
  assert.deepEqual(order.payments.map((p) => p.status), ["FAILED", "PAID"]);
  assert.equal(await startPayment(accessToken), null);
  assert.equal(await cancelUnpaidOrder(order.id, "test"), false);
});

test("saxta və köhnə webhook rədd olunur", () => {
  const { body, headers } = buildMockWebhook({ providerRef: "x", status: "PAID", amount: 100, currency: "AZN" });
  assert.equal(mockGateway.parseWebhook(body.replace("100", "1"), new Headers(headers)), null);
  assert.equal(mockGateway.parseWebhook(body, new Headers()), null);
  assert.equal(mockGateway.parseWebhook(body, new Headers({ ...headers, "x-demo-timestamp": String(Date.now() - 3_600_000) })), null);
});

test("vaxtı keçmiş ödənilməmiş sifariş ləğv olunur, gec gələn ödəniş qeyd edilir", async () => {
  await setStock(5);
  const { accessToken } = await createOrder(input(await newCart(1), 1));
  const ref = refOf(await startPayment(accessToken));
  await db.order.update({ where: { accessToken }, data: { createdAt: new Date(Date.now() - 31 * 60_000) } });
  await cancelExpiredOrders();
  assert.equal((await byToken(accessToken)).status, "CANCELLED");
  assert.equal(await getStock(), 5);

  await deliver({ providerRef: ref, status: "PAID", amount: 1300, currency: "AZN" }).send();
  const order = await byToken(accessToken);
  assert.equal(order.payments[0]?.status, "PAID");
  assert.ok(order.history.some((h) => h.note?.includes("geri qaytarılmalıdır")));
});

test("SMS kodu: 5 səhv cəhddən sonra düzgün kod da işləmir, kod bir dəfəlikdir", async () => {
  const first = await requestOtp(phone);
  assert.ok(first.ok && first.demoCode);
  assert.equal((await requestOtp(phone)).ok, false); // bir dəqiqə gözləmə
  const wrong = first.demoCode === "000000" ? "111111" : "000000";
  await Promise.all(Array.from({ length: 5 }, () => verifyOtp(phone, wrong)));
  assert.equal(await verifyOtp(phone, first.demoCode), false);

  await db.otpCode.deleteMany({ where: { phone } });
  const second = await requestOtp(phone);
  assert.ok(second.ok && second.demoCode);
  const code = second.demoCode;
  const results = await Promise.all([verifyOtp(phone, code), verifyOtp(phone, code)]);
  assert.deepEqual(results.sort(), [false, true]);
});
