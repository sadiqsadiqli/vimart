import { z } from "zod";
import { phoneSchema } from "@/lib/phone";

const text = (max: number) => z.string().trim().max(max, `Ən çox ${max} simvol`);
const optional = (max: number) => text(max).transform((v) => v || null);
const required = (max: number, message: string) => text(max).min(1, message);

export const checkoutSchema = z.object({
  idempotencyKey: z.uuid(),
  /** Müştərinin gördüyü yekun (qəpik). Qiymət bu arada dəyişibsə, sifariş yaradılmır. */
  expectedTotal: z.coerce.number().int().min(0),
  customerName: required(100, "Ad və soyadı yazın"),
  customerPhone: phoneSchema,
  regionId: required(50, "Şəhər və ya rayonu seçin"),
  settlement: optional(100),
  street: required(150, "Küçəni yazın"),
  building: required(20, "Bina və ya ev nömrəsini yazın"),
  apartment: optional(20),
  landmark: optional(200),
  note: optional(500),
  deliveryMethod: z.enum(["STANDARD", "EXPRESS"], "Çatdırılma üsulunu seçin"),
  paymentMethod: z.enum(["ONLINE_CARD", "CASH_ON_DELIVERY", "CARD_ON_DELIVERY"], "Ödəniş üsulunu seçin"),
  saveAddress: z.literal("1").optional().transform(Boolean),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** "Bakıxanov qəsəbəsi, Nizami küç., ev 12, mənzil 5" */
export function formatAddress(a: Pick<CheckoutInput, "settlement" | "street" | "building" | "apartment"> | { settlement: string | null; street: string; building: string | null; apartment: string | null }): string {
  return [a.settlement, a.street, a.building && `ev ${a.building}`, a.apartment && `mənzil ${a.apartment}`].filter(Boolean).join(", ");
}
