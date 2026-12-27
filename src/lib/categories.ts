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
  db.category.findFirst({ where: { slug, isActive: true }, select: { name: true } }),
);
