import "server-only";
import { cache } from "react";
import { db } from "./db";

/** Ana kateqoriyalar və alt kateqoriyaları. Bir sorğu daxilində bazaya bir dəfə gedir. */
export const getCategoryTree = cache(() =>
  db.category.findMany({
    where: { parentId: null, isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      icon: true,
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, slug: true, name: true },
      },
    },
  }),
);

export type CategoryNode = Awaited<ReturnType<typeof getCategoryTree>>[number];

export const getCategory = cache((slug: string) =>
  db.category.findFirst({
    where: { slug, isActive: true },
    select: {
      name: true,
      slug: true,
      parent: { select: { name: true, slug: true } },
      children: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } },
    },
  }),
);

/** Karusel üçün alt kateqoriyalar. Şəkil həmin kateqoriyanın ən çox satılan məhsulundandır. */
export async function getCategoryTiles() {
  const categories = await db.category.findMany({
    where: { isActive: true, parent: { isActive: true }, products: { some: { status: "ACTIVE" } } },
    orderBy: [{ parent: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    select: {
      slug: true,
      name: true,
      products: {
        where: { status: "ACTIVE" },
        orderBy: { soldCount: "desc" },
        take: 1,
        select: { images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } },
      },
    },
  });
  return categories.map(({ products, ...category }) => ({ ...category, image: products[0]?.images[0]?.url ?? null }));
}
