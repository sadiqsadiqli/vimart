import type { DeliveryMethod, DeliveryZone, PaymentMethod } from "@/generated/prisma/enums";

export type Rate = { zone: DeliveryZone; method: DeliveryMethod; price: number; freeFrom: number | null; minHours: number; maxHours: number };

/** Həm server, həm də sifariş formasındakı ilkin hesab eyni funksiyadan istifadə edir. */
export function deliveryFee(rate: Pick<Rate, "price" | "freeFrom">, subtotal: number): number {
  return rate.freeFrom !== null && subtotal >= rate.freeFrom ? 0 : rate.price;
}

/** (2, 4) → "2-4 saat", (24, 48) → "1-2 gün" */
export function deliveryTime({ minHours, maxHours }: Pick<Rate, "minHours" | "maxHours">): string {
  return minHours < 24 ? `${minHours}-${maxHours} saat` : `${Math.ceil(minHours / 24)}-${Math.ceil(maxHours / 24)} gün`;
}

export const deliveryMethodNames: Record<DeliveryMethod, string> = { STANDARD: "Standart", EXPRESS: "Ekspress" };

export const paymentMethodNames: Record<PaymentMethod, string> = {
  ONLINE_CARD: "Onlayn kartla",
  CASH_ON_DELIVERY: "Qapıda nağd",
  CARD_ON_DELIVERY: "Qapıda kartla",
};
