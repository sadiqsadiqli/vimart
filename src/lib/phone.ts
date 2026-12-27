import { z } from "zod";

const MOBILE = /^(10|50|51|55|60|70|77|99)\d{7}$/;

/** "050 123 45 67", "+994 50 123 45 67" → "+994501234567". Mobil nömrə deyilsə null. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^(00)?994/, "").replace(/^0/, "");
  return MOBILE.test(digits) ? `+994${digits}` : null;
}

/** "+994501234567" → "+994 50 123 45 67" */
export function formatPhone(phone: string): string {
  return phone.replace(/^\+994(\d{2})(\d{3})(\d{2})(\d{2})$/, "+994 $1 $2 $3 $4");
}

export const phoneSchema = z.string().transform((value, ctx) => {
  const phone = normalizePhone(value);
  if (phone) return phone;
  ctx.addIssue({ code: "custom", message: "Mobil nömrəni belə yazın: 050 123 45 67" });
  return z.NEVER;
});
