"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/features/auth/auth";
import { getCart } from "@/features/cart/cart";
import { cancelExpiredOrders, CheckoutError, createOrder } from "@/features/orders/service";
import { startPayment } from "@/features/payments/service";
import { db } from "@/lib/db";
import { checkoutSchema, type CheckoutInput } from "./schema";

export type CheckoutState = { message?: string; errors?: Partial<Record<string, string[]>> };

export async function placeOrderAction(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: "Qeyd olunan sahələri düzəldin.", errors: z.flattenError(parsed.error).fieldErrors };

  const { saveAddress, ...input } = parsed.data;
  const [user, cart] = await Promise.all([getCurrentUser(), getCart()]);
  await cancelExpiredOrders();

  let accessToken: string;
  try {
    ({ accessToken } = await createOrder({ ...input, cartId: cart?.id ?? "", userId: user?.id ?? null }));
  } catch (error) {
    if (!(error instanceof CheckoutError)) throw error;
    revalidatePath("/sifaris");
    return { message: error.message };
  }

  if (user && saveAddress) await rememberAddress(user.id, input);
  revalidatePath("/", "layout");
  const paymentUrl = input.paymentMethod === "ONLINE_CARD" ? await startPayment(accessToken) : null;
  redirect(paymentUrl ?? `/sifaris/${accessToken}`);
}

/** Eyni ünvan ikinci dəfə yazılmır. İlk ünvan defolt olur. */
async function rememberAddress(userId: string, input: Omit<CheckoutInput, "saveAddress">) {
  const { customerName: fullName, customerPhone: phone, regionId, settlement, street, building, apartment, landmark } = input;
  const same = await db.address.findFirst({ where: { userId, regionId, settlement, street, building, apartment }, select: { id: true } });
  if (same) return;
  const address = await db.address.create({ data: { userId, fullName, phone, regionId, settlement, street, building, apartment, landmark } });
  await db.user.updateMany({ where: { id: userId, defaultAddressId: null }, data: { defaultAddressId: address.id } });
}
