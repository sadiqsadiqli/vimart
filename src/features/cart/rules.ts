/** Bir məhsuldan bir sifarişdə ən çox */
export const MAX_PER_ITEM = 20;

export function clampQuantity(quantity: number, stock: number): number {
  return Math.max(1, Math.min(Math.trunc(quantity), stock, MAX_PER_ITEM));
}

type Line = { variantId: string; quantity: number };

/** Qonaq səbətindən hesaba yazılacaq sətirlər: eyni məhsulun sayları toplanır, stokdan çox olmur. */
export function mergeQuantities(userItems: Line[], guestItems: (Line & { stock: number })[]): Line[] {
  return guestItems
    .filter((item) => item.stock > 0)
    .map(({ variantId, quantity, stock }) => {
      const existing = userItems.find((i) => i.variantId === variantId)?.quantity ?? 0;
      return { variantId, quantity: clampQuantity(existing + quantity, stock) };
    });
}
