"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { mergeGuestCart } from "@/features/cart/cart";
import { db } from "@/lib/db";
import { phoneSchema } from "@/lib/phone";
import { safeNext } from "@/lib/safe-redirect";
import { signIn, signOut } from "./auth";
import { requestOtp } from "./otp";

export type LoginState = { step: "phone" | "code"; phone?: string; demoCode?: string; error?: string };

export async function requestCodeAction(_: LoginState, form: FormData): Promise<LoginState> {
  const raw = String(form.get("phone") ?? "");
  const phone = phoneSchema.safeParse(raw);
  if (!phone.success) return { step: "phone", phone: raw, error: phone.error.issues[0]?.message };

  const result = await requestOtp(phone.data);
  if (!result.ok) return { step: "phone", phone: raw, error: result.message };
  return { step: "code", phone: phone.data, demoCode: result.demoCode };
}

export async function verifyCodeAction(state: LoginState, form: FormData): Promise<LoginState> {
  const phone = String(form.get("phone") ?? "");
  try {
    await signIn("otp", { phone, code: String(form.get("code") ?? "").replace(/\s/g, ""), redirect: false });
  } catch (error) {
    if (error instanceof AuthError) return { ...state, error: "Kod yanlışdır və ya vaxtı bitib. Yenidən yoxlayın." };
    throw error;
  }
  const user = await db.user.findUnique({ where: { phone }, select: { id: true } });
  if (user) await mergeGuestCart(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
