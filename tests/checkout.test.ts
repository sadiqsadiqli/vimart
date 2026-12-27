import assert from "node:assert/strict";
import { test } from "node:test";
import { clampQuantity, mergeQuantities } from "../src/features/cart/rules";
import { deliveryFee, deliveryTime } from "../src/features/checkout/delivery";
import { checkoutSchema, formatAddress } from "../src/features/checkout/schema";
import { formatDateTime } from "../src/lib/dates";
import { formatPhone, normalizePhone } from "../src/lib/phone";
import { safeNext } from "../src/lib/safe-redirect";

test("telefon nömrəsi vahid formata salınır", () => {
  for (const input of ["050 123 45 67", "+994 50 123-45-67", "00994501234567", "501234567"]) assert.equal(normalizePhone(input), "+994501234567", input);
  for (const input of ["", "012 555 55 55", "05012345", "+7 900 123 45 67", "050123456789"]) assert.equal(normalizePhone(input), null, input);
  assert.equal(formatPhone("+994501234567"), "+994 50 123 45 67");
});

test("yalnız öz saytımıza qayıdılır", () => {
  assert.equal(safeNext("/sifaris?a=1"), "/sifaris?a=1");
  for (const bad of ["https://pis.example", "//pis.example", "/\\pis.example", "/\t/pis.example", "javascript:alert(1)", undefined]) assert.equal(safeNext(bad), "/hesab", String(bad));
});

test("səbətdə say stokdan və limitdən çox olmur", () => {
  assert.equal(clampQuantity(50, 100), 20);
  assert.equal(clampQuantity(5, 3), 3);
  assert.deepEqual(
    mergeQuantities([{ variantId: "a", quantity: 2 }], [{ variantId: "a", quantity: 3, stock: 4 }, { variantId: "b", quantity: 1, stock: 9 }, { variantId: "c", quantity: 1, stock: 0 }]),
    [{ variantId: "a", quantity: 4 }, { variantId: "b", quantity: 1 }],
  );
});

test("çatdırılma haqqı və vaxtı", () => {
  assert.equal(deliveryFee({ price: 300, freeFrom: 5000 }, 4999), 300);
  assert.equal(deliveryFee({ price: 300, freeFrom: 5000 }, 5000), 0);
  assert.equal(deliveryFee({ price: 700, freeFrom: null }, 999999), 700);
  assert.equal(deliveryTime({ minHours: 2, maxHours: 4 }), "2-4 saat");
  assert.equal(deliveryTime({ minHours: 72, maxHours: 144 }), "3-6 gün");
});

test("sifariş forması: boş sahələr aydın xəta verir", () => {
  const result = checkoutSchema.safeParse({ customerName: " ", customerPhone: "123" });
  assert.equal(result.success, false);
  const paths = result.error!.issues.map((i) => i.path[0]);
  for (const field of ["customerName", "customerPhone", "deliveryMethod", "paymentMethod"]) assert.ok(paths.includes(field), field);
  assert.equal(formatAddress({ settlement: null, street: "Nizami küç.", building: "12", apartment: "5" }), "Nizami küç., ev 12, mənzil 5");
});

test("tarix Bakı vaxtı ilə göstərilir", () => {
  assert.equal(formatDateTime(new Date("2026-12-27T20:30:00Z")), "28 dekabr, 00:30");
});
