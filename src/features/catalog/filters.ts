import { z } from "zod";

/** URL ⇄ filtr. Bütün filtrlər ünvandadır: səhifəni paylaşmaq və geri qayıtmaq işləyir. */

export const sortLabels = {
  uygun: "Ən uyğun",
  populyar: "Çox satılan",
  ucuz: "Əvvəlcə ucuz",
  baha: "Əvvəlcə baha",
  reytinq: "Yüksək reytinq",
  yeni: "Yeni gələn",
} as const;

export type Sort = keyof typeof sortLabels;
export const ratingOptions = [4.5, 4] as const;

export type Filters = {
  /** Manatla */
  min?: number;
  max?: number;
  brands: string[];
  inStock: boolean;
  discount: boolean;
  rating?: number;
  sort?: Sort;
  page: number;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (value: unknown) => (Array.isArray(value) ? value[0] : value) || undefined;
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(first, schema.optional()).catch(undefined);
const manat = z.coerce.number().int().min(0).max(1_000_000);

const schema = z.object({
  min: optional(manat),
  max: optional(manat),
  brend: z
    .preprocess((v) => (v === undefined ? [] : [v].flat()), z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).max(30))
    .catch([]),
  stok: optional(z.literal("1")),
  endirim: optional(z.literal("1")),
  reytinq: optional(z.coerce.number().refine((n) => ratingOptions.some((o) => o === n))),
  sirala: optional(z.enum(Object.keys(sortLabels) as [Sort, ...Sort[]])),
  sehife: optional(z.coerce.number().int().min(1).max(10_000)),
});

/** Yanlış dəyər səhv vermir, sadəcə nəzərə alınmır. */
export function parseFilters(params: RawSearchParams): Filters {
  const raw = schema.parse(params);
  const [min, max] =
    raw.min !== undefined && raw.max !== undefined && raw.min > raw.max ? [raw.max, raw.min] : [raw.min, raw.max];
  return {
    min,
    max,
    brands: [...new Set(raw.brend)],
    inStock: raw.stok === "1",
    discount: raw.endirim === "1",
    rating: raw.reytinq,
    sort: raw.sirala,
    page: raw.sehife ?? 1,
  };
}

/** Filtrdən təmiz ünvan yaradır (boş sahələr düşür). */
export function buildHref(path: string, filters: Partial<Filters>, q?: string): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  for (const brand of filters.brands ?? []) params.append("brend", brand);
  if (filters.inStock) params.set("stok", "1");
  if (filters.discount) params.set("endirim", "1");
  if (filters.rating) params.set("reytinq", String(filters.rating));
  if (filters.sort) params.set("sirala", filters.sort);
  if (filters.page && filters.page > 1) params.set("sehife", String(filters.page));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function countActiveFilters(f: Filters): number {
  return (
    f.brands.length + Number(f.min !== undefined || f.max !== undefined) + Number(f.inStock) + Number(f.discount) + Number(f.rating !== undefined)
  );
}
