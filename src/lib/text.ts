/** Rəqəmlə ölçü vahidi ayrı sətirlərə düşməsin: "1,7 l" */
export function keepUnits(text: string): string {
  return text.replace(/(\d) (?=\p{L})/gu, "$1\u00a0");
}

/** 1500 → "1,5 kq", 400 → "400 q" */
export function formatWeight(grams: number): string {
  return grams >= 1000 ? `${String(grams / 1000).replace(".", ",")}\u00a0kq` : `${grams}\u00a0q`;
}

/** 4.5 → "4,5" */
export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

/** JSON-LD üçün: "<" kodlanır ki, mətn <script> teqini bağlaya bilməsin (XSS) */
export function toJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
