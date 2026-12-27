type VariantLike = { price: number; compareAtPrice: number | null; stock: number };

/**
 * Product cədvəlindəki hesablanmış sahələr. Variant dəyişəndə eyni
 * tranzaksiyada yenilənməlidir. Endirim kartda görünən (ən ucuz) variantdan
 * götürülür ki, siyahıdakı qiymət və endirim filtri bir-birinə uyğun olsun.
 */
export function summarizeVariants(activeVariants: VariantLike[]) {
  const cheapest = activeVariants.reduce<VariantLike | undefined>((min, v) => (!min || v.price < min.price ? v : min), undefined);
  return {
    minPrice: cheapest?.price ?? 0,
    hasDiscount: cheapest?.compareAtPrice != null,
    inStock: activeVariants.some((v) => v.stock > 0),
  };
}
