import "server-only";
import { shelfSlugs } from "@/components/illustrations/products";
import { db } from "./db";

/** Hero rəfindəki məhsullar. Qiymətlər bazadan gəlir, sıra isə rəsmlərin sırasıdır. */
export async function getShelfProducts() {
  const products = await db.product.findMany({
    where: { slug: { in: shelfSlugs }, status: "ACTIVE" },
    select: {
      slug: true,
      name: true,
      category: { select: { slug: true } },
      variants: { where: { isActive: true }, orderBy: { price: "asc" }, select: { price: true, compareAtPrice: true } },
    },
  });

  return products
    .sort((a, b) => shelfSlugs.indexOf(a.slug) - shelfSlugs.indexOf(b.slug))
    .flatMap(({ variants, category, ...product }) => {
      const cheapest = variants[0];
      if (!cheapest) return [];
      return {
        ...product,
        categorySlug: category.slug,
        price: cheapest.price,
        oldPrice: cheapest.compareAtPrice,
        /** Variantların qiyməti fərqlidirsə, "3,40 ₼-dan" yazılır */
        isFrom: variants.some((v) => v.price > cheapest.price),
      };
    });
}

export type ShelfProduct = Awaited<ReturnType<typeof getShelfProducts>>[number];
