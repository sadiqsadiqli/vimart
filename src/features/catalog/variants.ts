import { formatWeight } from "@/lib/text";

export type VariantOption = {
  id: string;
  color: string | null;
  size: string | null;
  weightGrams: number | null;
  stock: number;
};

/** İkinci seçim oxu: ölçü, yaddaş və ya çəki */
export function sizeLabel(v: Pick<VariantOption, "size" | "weightGrams">): string | null {
  return v.size ?? (v.weightGrams ? formatWeight(v.weightGrams) : null);
}

export function sizeGroupName(variants: VariantOption[]): string {
  if (variants.some((v) => v.size && /\d+ (GB|TB)$/.test(v.size))) return "Yaddaş";
  if (variants.some((v) => v.size && /\d (l|ml)$/.test(v.size))) return "Həcm";
  return variants.some((v) => v.size) ? "Ölçü" : "Çəki";
}

/** Rəng dəyişəndə eyni ölçü saxlanılır, o yoxdursa və ya bitibsə, stokda olan götürülür. */
export function variantForColor<T extends VariantOption>(variants: T[], color: string | null, current: T): T {
  const sameColor = variants.filter((v) => v.color === color);
  const sameSize = sameColor.find((v) => sizeLabel(v) === sizeLabel(current));
  if (sameSize && sameSize.stock > 0) return sameSize;
  return sameColor.find((v) => v.stock > 0) ?? sameSize ?? sameColor[0] ?? current;
}
