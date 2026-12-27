import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { deliveryFee } from "@/features/checkout/delivery";
import { formatAddress, type CheckoutInput } from "@/features/checkout/schema";
import { sizeLabel } from "@/features/catalog/variants";
import { db } from "@/lib/db";
import { summarizeVariants } from "@/lib/product-summary";

/** Ödənilməyən onlayn sifariş bu müddətdən sonra ləğv olunur və stok qayıdır. */
export const UNPAID_TTL_MS = 30 * 60_000;

type Tx = Prisma.TransactionClient;

/** Müştəriyə göstərilə bilən xəta */
export class CheckoutError extends Error {}

type CreateOrderInput = Omit<CheckoutInput, "saveAddress"> & { cartId: string; userId: string | null };

/**
 * Səbəti sifarişə çevirir. Hamısı bir tranzaksiyadadır: ya sifariş, stok və
 * səbət birlikdə dəyişir, ya da heç nə dəyişmir.
 */
export async function createOrder(input: CreateOrderInput): Promise<{ accessToken: string }> {
  const findExisting = () =>
    db.order.findUnique({ where: { idempotencyKey: input.idempotencyKey }, select: { accessToken: true } });

  const existing = await findExisting();
  if (existing) return existing;

  try {
    return await db.$transaction((tx) => placeOrder(tx, input));
  } catch (error) {
    // Düyməyə iki dəfə basılıb: ikinci sorğu birincinin sifarişini qaytarır
    const winner = await findExisting();
    if (winner) return winner;
    throw error;
  }
}

async function placeOrder(tx: Tx, input: CreateOrderInput) {
  const region = await tx.region.findFirst({
    where: { id: input.regionId, isActive: true, children: { none: {} } },
    select: { id: true, name: true, zone: true, parent: { select: { name: true } } },
  });
  if (!region) throw new CheckoutError("Şəhər və ya rayonu yenidən seçin.");
  const rate = await tx.deliveryRate.findFirst({ where: { zone: region.zone, method: input.deliveryMethod, isActive: true } });
  if (!rate) throw new CheckoutError("Bu üsulla həmin ünvana çatdırılma yoxdur. Başqa üsul seçin.");

  // Sətirləri silmək həm də kilidləyir: eyni səbətdən paralel ikinci sifariş boş qalır
  const cartItems = await tx.cartItem.findMany({ where: { cartId: input.cartId }, orderBy: { variantId: "asc" } });
  const deleted = await tx.cartItem.deleteMany({ where: { cartId: input.cartId } });
  if (cartItems.length === 0 || deleted.count !== cartItems.length) {
    throw new CheckoutError("Səbət dəyişib. Səhifəni yeniləyib yenidən yoxlayın.");
  }

  const lines = [];
  for (const { variantId, quantity } of cartItems) {
    // Şərtli azaltma: iki alıcı eyni anda son məhsulu ala bilmir
    const taken = await tx.productVariant.updateMany({
      where: { id: variantId, isActive: true, stock: { gte: quantity }, product: { status: "ACTIVE" } },
      data: { stock: { decrement: quantity } },
    });
    const variant = await tx.productVariant.findUniqueOrThrow({
      where: { id: variantId },
      include: {
        product: {
          select: { id: true, name: true, images: { orderBy: { position: "asc" }, select: { url: true, variantId: true } }, variants: { select: { id: true, color: true } } },
        },
      },
    });
    if (taken.count === 0) throw new CheckoutError(`“${variant.product.name}” stokda çatmır. Səbətdə sayı dəyişin.`);

    const { product } = variant;
    const sameColor = product.variants.filter((v) => v.color === variant.color).map((v) => v.id);
    lines.push({
      productId: product.id,
      stockAfter: variant.stock,
      item: {
        variantId,
        productName: product.name,
        variantLabel: [variant.color, sizeLabel(variant)].filter(Boolean).join(", ") || null,
        sku: variant.sku,
        imageUrl: (product.images.find((i) => i.variantId && sameColor.includes(i.variantId)) ?? product.images[0])?.url ?? null,
        unitPrice: variant.price,
        quantity,
        lineTotal: variant.price * quantity,
      },
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.item.lineTotal, 0);
  const fee = deliveryFee(rate, subtotal);
  const total = subtotal + fee;
  if (total !== input.expectedTotal) throw new CheckoutError("Qiymət dəyişib. Yeni məbləğə baxıb yenidən təsdiqləyin.");

  const now = Date.now();
  const order = await tx.order.create({
    data: {
      idempotencyKey: input.idempotencyKey,
      userId: input.userId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      regionId: region.id,
      regionName: [region.parent?.name, region.name].filter(Boolean).join(", "),
      addressLine: formatAddress(input),
      landmark: input.landmark,
      note: input.note,
      deliveryMethod: input.deliveryMethod,
      deliveryFrom: new Date(now + rate.minHours * 3_600_000),
      deliveryTo: new Date(now + rate.maxHours * 3_600_000),
      paymentMethod: input.paymentMethod,
      subtotal,
      deliveryFee: fee,
      total,
      items: { create: lines.map((line) => line.item) },
      history: { create: { toStatus: "PENDING", actorId: input.userId } },
      // Onlayn ödənişin sətrini startPayment yaradır
      payments: input.paymentMethod === "ONLINE_CARD" ? undefined : { create: { provider: "OFFLINE", method: input.paymentMethod, amount: total } },
    },
    select: { id: true, accessToken: true },
  });

  await tx.stockMovement.createMany({
    data: lines.map(({ item, stockAfter }) => ({ variantId: item.variantId, type: "SALE" as const, quantity: -item.quantity, stockAfter, orderId: order.id, actorId: input.userId })),
  });
  for (const line of lines) await refreshProduct(tx, line.productId, line.item.quantity);
  return { accessToken: order.accessToken };
}

/** Məhsulun hesablanmış sahələrini və satış sayını yeniləyir. */
async function refreshProduct(tx: Tx, productId: string, soldDelta: number) {
  const variants = await tx.productVariant.findMany({ where: { productId, isActive: true } });
  await tx.product.update({ where: { id: productId }, data: { ...summarizeVariants(variants), soldCount: { increment: soldDelta } } });
}

/** Sifariş sətrini kilidləyir ki, ləğv və ödəniş bildirişi eyni anda işləməsin. */
export async function lockOrder(tx: Tx, orderId: string) {
  await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`;
  return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true, payments: true } });
}

/** Yalnız gözləmədə olan və ödənilməmiş sifariş ləğv olunur. Stok geri qayıdır. */
export async function cancelUnpaidOrder(orderId: string, note: string, actorId: string | null = null): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (order.status !== "PENDING" || order.payments.some((p) => p.status === "PAID")) return false;

    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED", cancelledAt: new Date(), history: { create: { fromStatus: "PENDING", toStatus: "CANCELLED", actorId, note } } },
    });
    await tx.payment.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "CANCELLED" } });

    for (const { variantId, quantity } of [...order.items].sort((a, b) => (a.variantId ?? "").localeCompare(b.variantId ?? ""))) {
      if (!variantId) continue;
      const variant = await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: quantity } }, select: { stock: true, productId: true } });
      await tx.stockMovement.create({ data: { variantId, type: "CANCEL_RETURN", quantity, stockAfter: variant.stock, orderId, actorId } });
      await refreshProduct(tx, variant.productId, -quantity);
    }
    return true;
  });
}

/** Ayrıca cron tələb etmir: yeni sifarişdən əvvəl və sifariş səhifəsi açılanda çağırılır. */
export async function cancelExpiredOrders(now = new Date()): Promise<number> {
  const expired = await db.order.findMany({
    where: {
      status: "PENDING",
      paymentMethod: "ONLINE_CARD",
      createdAt: { lt: new Date(now.getTime() - UNPAID_TTL_MS) },
      payments: { none: { status: "PAID" } },
    },
    orderBy: { createdAt: "asc" },
    take: 20,
    select: { id: true },
  });
  let count = 0;
  for (const { id } of expired) if (await cancelUnpaidOrder(id, "Ödəniş vaxtında edilmədi")) count++;
  return count;
}
