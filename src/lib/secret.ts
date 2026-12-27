import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Sessiya, OTP heşi və demo webhook imzası üçün gizli açar. */
export function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  // Vercel + Neon demosu: ayrıca açar verilməyibsə, bazanın təsadüfi parollu ünvanından törədilir
  if (process.env.VERCEL && process.env.DATABASE_URL) {
    return createHash("sha256").update(`vimart-auth\n${process.env.DATABASE_URL}`).digest("hex");
  }
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET təyin olunmayıb (bax: .env.example)");
  return "yalniz-lokal-inkisaf-ucun";
}

/** `purpose` eyni açarın müxtəlif işlərdə bir-birini əvəz etməsinin qarşısını alır. */
export function hmac(purpose: string, value: string): string {
  return createHmac("sha256", getSecret()).update(`${purpose}\n${value}`).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
