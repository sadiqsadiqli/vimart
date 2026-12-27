import "server-only";
import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { hmac, safeEqual } from "@/lib/secret";
import { sendSms } from "./sms";

const TTL_MS = 5 * 60_000;
const RESEND_MS = 60_000;
const MAX_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

type RequestResult = { ok: true; demoCode?: string } | { ok: false; message: string };

export async function requestOtp(phone: string): Promise<RequestResult> {
  const recent = await db.otpCode.findMany({
    where: { phone, createdAt: { gt: new Date(Date.now() - 3_600_000) } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  const last = recent[0];
  if (last && Date.now() - last.createdAt.getTime() < RESEND_MS) {
    return { ok: false, message: "Yeni kodu bir dəqiqədən sonra istəyə bilərsiniz." };
  }
  if (recent.length >= MAX_PER_HOUR) return { ok: false, message: "Çox sayda kod istənilib. Bir saatdan sonra yoxlayın." };

  const code = String(randomInt(1_000_000)).padStart(6, "0");
  await db.otpCode.create({ data: { phone, codeHash: hmac("otp", `${phone}:${code}`), expiresAt: new Date(Date.now() + TTL_MS) } });
  return { ok: true, ...(await sendSms(phone, code)) };
}

/** Yalnız sonuncu kod keçərlidir. Cəhd sayğacı yoxlamadan əvvəl artır ki, paralel sorğular limiti keçməsin. */
export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const otp = await db.otpCode.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } });
  if (!otp) return false;

  const usable = { id: otp.id, consumedAt: null, expiresAt: { gt: new Date() } };
  const attempt = await db.otpCode.updateMany({
    where: { ...usable, attempts: { lt: MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (attempt.count === 0 || !safeEqual(otp.codeHash, hmac("otp", `${phone}:${code}`))) return false;

  const consumed = await db.otpCode.updateMany({ where: usable, data: { consumedAt: new Date() } });
  return consumed.count === 1;
}
