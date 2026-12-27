import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { getCurrentUser } from "@/features/auth/auth";
import { sizeLabel } from "@/features/catalog/variants";
import { db } from "@/lib/db";
import { clampQuantity, mergeQuantities } from "./rules";

const COOKIE = "vimart_cart";
const MAX_AGE = 30 * 24 * 3600;

/** Daxil olmuş istifadəçinin səbəti hesabına, qonağınkı httpOnly cookie-yə bağlıdır. */
async function cartKey() {
  const user = await getCurrentUser();
  if (user) return { userId: user.id };
  const guestToken = (await cookies()).get(COOKIE)?.value;
  return guestToken ? { guestToken } : null;
}

export const getCart = cache(async () => {
  const where = await cartKey();
  if (!where) return null;
  const cart = await db.cart.findUnique({
    where,
    select: {
      id: true,
      items: {
        orderBy: { createdAt: "asc" },
        select: {
          quantity: true,
          variant: {
            select: {
              id: true, sku: true, color: true, size: true, weightGrams: true, price: true, compareAtPrice: true, stock: true, isActive: true,
              product: {
                select: {
                  name: true, slug: true, status: true,
                  images: { orderBy: { position: "asc" }, select: { url: true, variantId: true } },
                  variants: { select: { id: true, color: true } },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!cart) return null;

  const items = cart.items.map(({ quantity, variant }) => {
    const { product } = variant;
    const sameColor = product.variants.filter((v) => v.color === variant.color).map((v) => v.id);
    const available = variant.isActive && product.status === "ACTIVE" ? variant.stock : 0;
    return {
      variantId: variant.id,
      sku: variant.sku,
      name: product.name,
      slug: product.slug,
      label: [variant.color, sizeLabel(variant)].filter(Boolean).join(", "),
      image: (product.images.find((i) => i.variantId && sameColor.includes(i.variantId)) ?? product.images[0])?.url ?? null,
      price: variant.price,
      oldPrice: variant.compareAtPrice,
      quantity,
      available,
      lineTotal: variant.price * quantity,
    };
  });
  return {
    id: cart.id,
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: items.reduce((sum, i) => sum + i.lineTotal, 0),
    /** Stokda çatmayan məhsul varsa, sifariş vermək olmur */
    hasProblem: items.some((i) => i.quantity > i.available),
  };
});

export type Cart = NonNullable<Awaited<ReturnType<typeof getCart>>>;
export type CartLine = Cart["items"][number];

export async function getCartCount(): Promise<number> {
  const cart = await cartKey();
  if (!cart) return 0;
  const { _sum } = await db.cartItem.aggregate({ where: { cart }, _sum: { quantity: true } });
  return _sum.quantity ?? 0;
}

/** Yalnız Server Action-dan çağırılır: qonaq üçün cookie yaradır. */
async function getOrCreateCartId(): Promise<string> {
  let where = await cartKey();
  if (!where) {
    where = { guestToken: randomBytes(32).toString("base64url") };
    (await cookies()).set(COOKIE, where.guestToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE,
    });
  }
  const expiresAt = "guestToken" in where ? new Date(Date.now() + MAX_AGE * 1000) : null;
  const cart = await db.cart.upsert({ where, create: { ...where, expiresAt }, update: { expiresAt }, select: { id: true } });
  return cart.id;
}

/** Səbətə yazılan yekun sayı qaytarır, məhsul bitibsə 0. */
export async function addItem(variantId: string, quantity: number): Promise<number> {
  const variant = await db.productVariant.findFirst({
    where: { id: variantId, isActive: true, product: { status: "ACTIVE" } },
    select: { stock: true },
  });
  if (!variant || variant.stock === 0) return 0;

  const cartId = await getOrCreateCartId();
  const key = { cartId_variantId: { cartId, variantId } };
  const existing = await db.cartItem.findUnique({ where: key, select: { quantity: true } });
  const next = clampQuantity((existing?.quantity ?? 0) + quantity, variant.stock);
  await db.cartItem.upsert({ where: key, create: { cartId, variantId, quantity: next }, update: { quantity: next } });
  return next;
}

export async function setItemQuantity(variantId: string, quantity: number): Promise<void> {
  const cart = await cartKey();
  if (!cart) return;
  if (quantity <= 0) {
    await db.cartItem.deleteMany({ where: { cart, variantId } });
    return;
  }
  const variant = await db.productVariant.findUnique({ where: { id: variantId }, select: { stock: true } });
  if (!variant || variant.stock === 0) return;
  await db.cartItem.updateMany({ where: { cart, variantId }, data: { quantity: clampQuantity(quantity, variant.stock) } });
}

/** Girişdən sonra qonaq səbəti hesabın səbətinə əlavə olunur. */
export async function mergeGuestCart(userId: string): Promise<void> {
  const store = await cookies();
  const guestToken = store.get(COOKIE)?.value;
  if (!guestToken) return;

  await db.$transaction(async (tx) => {
    const guest = await tx.cart.findUnique({
      where: { guestToken },
      select: { id: true, items: { select: { variantId: true, quantity: true, variant: { select: { stock: true } } } } },
    });
    if (!guest) return;
    const cart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true, items: { select: { variantId: true, quantity: true } } },
    });
    for (const { variantId, quantity } of mergeQuantities(cart.items, guest.items.map((i) => ({ ...i, stock: i.variant.stock })))) {
      await tx.cartItem.upsert({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
        create: { cartId: cart.id, variantId, quantity },
        update: { quantity },
      });
    }
    await tx.cart.delete({ where: { id: guest.id } });
  });
  store.delete(COOKIE);
}
