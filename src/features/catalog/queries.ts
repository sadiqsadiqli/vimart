import "server-only";
import { cache } from "react";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { discountPercent } from "@/lib/money";
import type { Filters, Sort } from "./filters";

const PAGE_SIZE = 12;

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  inStock: true,
  ratingAvg: true,
  ratingCount: true,
  brand: { select: { name: true } },
  images: { orderBy: { position: "asc" }, select: { url: true, variantId: true } },
  variants: {
    where: { isActive: true },
    orderBy: [{ price: "asc" }, { position: "asc" }],
    select: { id: true, price: true, compareAtPrice: true, color: true, colorHex: true },
  },
} satisfies Prisma.ProductSelect;

function toCard(product: Prisma.ProductGetPayload<{ select: typeof cardSelect }>) {
  const { variants, images, brand, ratingAvg, ...rest } = product;
  const cheapest = variants[0];
  const colors = new Map(variants.flatMap((v) => (v.color && v.colorHex ? [[v.color, v.colorHex] as const] : [])));
  return {
    ...rest,
    brand: brand?.name ?? null,
    rating: Number(ratingAvg),
    image: images[0]?.url ?? null,
    price: cheapest?.price ?? 0,
    oldPrice: cheapest?.compareAtPrice ?? null,
    /** Variantların qiyməti fərqlidirsə, "3,40 ₼-dan" yazılır */
    isFrom: variants.some((v) => v.price > (cheapest?.price ?? 0)),
    colors: [...colors].map(([name, hex]) => ({ name, hex })),
  };
}

export type ProductCardData = ReturnType<typeof toCard>;

const orderBy: Record<Exclude<Sort, "uygun">, Prisma.ProductOrderByWithRelationInput[]> = {
  populyar: [{ soldCount: "desc" }, { id: "asc" }],
  ucuz: [{ minPrice: "asc" }, { id: "asc" }],
  baha: [{ minPrice: "desc" }, { id: "asc" }],
  reytinq: [{ ratingAvg: "desc" }, { ratingCount: "desc" }, { id: "asc" }],
  yeni: [{ createdAt: "desc" }, { id: "asc" }],
};

export type CatalogScope =
  | { type: "all" }
  | { type: "category"; slug: string }
  /** Axtarış nəticəsi: id-lər uyğunluq sırası ilə */
  | { type: "search"; ids: string[] };

function scopeWhere(scope: CatalogScope): Prisma.ProductWhereInput {
  switch (scope.type) {
    case "all":
      return { status: "ACTIVE" };
    case "category":
      return { status: "ACTIVE", category: { OR: [{ slug: scope.slug }, { parent: { slug: scope.slug } }] } };
    case "search":
      return { status: "ACTIVE", id: { in: scope.ids } };
  }
}

function filterWhere(f: Filters): Prisma.ProductWhereInput {
  return {
    minPrice: { gte: f.min === undefined ? undefined : f.min * 100, lte: f.max === undefined ? undefined : f.max * 100 },
    brand: f.brands.length ? { slug: { in: f.brands } } : undefined,
    inStock: f.inStock || undefined,
    hasDiscount: f.discount || undefined,
    ratingAvg: f.rating === undefined ? undefined : { gte: f.rating },
  };
}

export async function getCatalog(scope: CatalogScope, filters: Filters) {
  const base = scopeWhere(scope);
  const where: Prisma.ProductWhereInput = { AND: [base, filterWhere(filters)] };
  const sort: Sort = filters.sort && (filters.sort !== "uygun" || scope.type === "search") ? filters.sort : scope.type === "search" ? "uygun" : "populyar";

  const [total, prices, brandCounts] = await Promise.all([
    db.product.count({ where }),
    db.product.aggregate({ where: base, _min: { minPrice: true }, _max: { minPrice: true } }),
    db.product.groupBy({ by: ["brandId"], where: base, _count: true }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const skip = (page - 1) * PAGE_SIZE;

  const [brands, products] = await Promise.all([
    db.brand.findMany({
      where: { id: { in: brandCounts.flatMap((b) => b.brandId ?? []) } },
      select: { id: true, slug: true, name: true },
    }),
    sort === "uygun" && scope.type === "search"
      ? getRankedPage(scope.ids, where, skip)
      : db.product.findMany({ where, orderBy: orderBy[sort === "uygun" ? "populyar" : sort], skip, take: PAGE_SIZE, select: cardSelect }),
  ]);

  return {
    products: products.map(toCard),
    total,
    page,
    pageCount,
    sort,
    facets: {
      minPrice: Math.floor((prices._min.minPrice ?? 0) / 100),
      maxPrice: Math.ceil((prices._max.minPrice ?? 0) / 100),
      brands: brands
        .map(({ id, ...brand }) => ({ ...brand, count: brandCounts.find((b) => b.brandId === id)?._count ?? 0 }))
        .sort((a, b) => a.name.localeCompare(b.name, "az")),
    },
  };
}

export type CatalogResult = Awaited<ReturnType<typeof getCatalog>>;

/** Filtrdən keçən axtarış nəticələrini uyğunluq sırasında saxlayır. */
async function getRankedPage(ids: string[], where: Prisma.ProductWhereInput, skip: number) {
  const matching = new Set((await db.product.findMany({ where, select: { id: true } })).map((p) => p.id));
  return getByIds(ids.filter((id) => matching.has(id)).slice(skip, skip + PAGE_SIZE));
}

async function getByIds(ids: string[]) {
  const rows = await db.product.findMany({ where: { id: { in: ids }, status: "ACTIVE" }, select: cardSelect });
  return rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export async function getCardsByIds(ids: string[]) {
  return (await getByIds(ids)).map(toCard);
}

export async function getBestSellers(take = 8) {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", inStock: true },
    orderBy: orderBy.populyar,
    take,
    select: cardSelect,
  });
  return products.map(toCard);
}

/** Endirimli məhsullardan hər gün (Bakı vaxtı ilə) növbə ilə başqa dəst göstərilir. */
export async function getDailyDeals(now: Date, take = 6) {
  const products = (
    await db.product.findMany({
      where: { status: "ACTIVE", inStock: true, hasDiscount: true },
      orderBy: { id: "asc" },
      select: cardSelect,
    })
  ).map(toCard);
  const bakuDay = Math.floor((now.getTime() + 4 * 3_600_000) / 86_400_000);
  const start = products.length ? (bakuDay * take) % products.length : 0;
  return [...products.slice(start), ...products.slice(0, start)]
    .slice(0, take)
    .sort((a, b) => discountPercent(b.price, b.oldPrice) - discountPercent(a.price, a.oldPrice));
}

/** Hero rəfində duran məhsullar və hansı rəngdə göründükləri. */
const shelf: [slug: string, color?: string][] = [
  ["qara-cay-iriyarpaq"],
  ["elektrik-caydani-1-7-l"],
  ["kend-sudu-3-2"],
  ["simsiz-qulaqliq-seda-pro", "Ağ"],
  ["armudu-stekan-desti-6-eded"],
  ["smartfon-nova-x5", "Qara"],
  ["mekteb-cantasi", "Yaşıl"],
  ["taxta-kublar-50-eded"],
];

export async function getShelfProducts() {
  const products = await db.product.findMany({
    where: { slug: { in: shelf.map(([slug]) => slug) }, status: "ACTIVE" },
    select: cardSelect,
  });
  return shelf.flatMap(([slug, color]) => {
    const product = products.find((p) => p.slug === slug);
    if (!product) return [];
    const ids = product.variants.filter((v) => v.color === color).map((v) => v.id);
    const image = product.images.find((i) => i.variantId && ids.includes(i.variantId))?.url;
    const card = toCard(product);
    return { ...card, image: image ?? card.image };
  });
}

export const getProduct = cache(async (slug: string) => {
  const product = await db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      specs: true,
      seoTitle: true,
      seoDescription: true,
      ratingAvg: true,
      ratingCount: true,
      brand: { select: { name: true, slug: true } },
      category: { select: { id: true, name: true, slug: true, parentId: true, parent: { select: { name: true, slug: true } } } },
      images: { orderBy: { position: "asc" }, select: { url: true, alt: true, variantId: true } },
      variants: {
        where: { isActive: true },
        orderBy: { position: "asc" },
        select: { id: true, sku: true, color: true, colorHex: true, size: true, weightGrams: true, price: true, compareAtPrice: true, stock: true, lowStockAt: true },
      },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, rating: true, comment: true, createdAt: true, user: { select: { name: true } } },
      },
    },
  });
  return product && { ...product, ratingAvg: Number(product.ratingAvg) };
});

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

/** Əvvəl eyni alt kateqoriya, sonra qonşu kateqoriyalar. */
export async function getSimilarProducts({ id, category }: ProductDetail, take = 6) {
  const products = await db.product.findMany({
    where: {
      status: "ACTIVE",
      id: { not: id },
      category: { OR: [{ id: category.id }, ...(category.parentId ? [{ parentId: category.parentId }] : [])] },
    },
    orderBy: orderBy.populyar,
    take: 30,
    select: { ...cardSelect, categoryId: true },
  });
  return products
    .sort((a, b) => Number(b.categoryId === category.id) - Number(a.categoryId === category.id))
    .slice(0, take)
    .map(({ categoryId: _, ...product }) => toCard(product));
}
