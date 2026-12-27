/** Məbləğlər layihədə hər yerdə qəpiklə (tam ədəd) saxlanılır. */

/** 129900 → "1 299,00 ₼" */
export function formatAzn(qepik: number): string {
  assertQepik(qepik);
  const abs = Math.abs(qepik);
  const manat = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  const rest = String(abs % 100).padStart(2, "0");
  return `${qepik < 0 ? "-" : ""}${manat},${rest}\u00a0₼`;
}

/** Endirim faizi (tam ədəd). Endirim yoxdursa 0. */
export function discountPercent(price: number, compareAtPrice: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.floor(((compareAtPrice - price) / compareAtPrice) * 100);
}

function assertQepik(value: number): void {
  if (!Number.isSafeInteger(value)) throw new RangeError(`Məbləğ tam qəpik olmalıdır: ${value}`);
}
