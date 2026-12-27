import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.product.findMany({ where: { status: "ACTIVE" }, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: site.url },
    { url: `${site.url}/kataloq` },
    ...categories.map((c) => ({ url: `${site.url}/kateqoriya/${c.slug}`, lastModified: c.updatedAt })),
    ...products.map((p) => ({ url: `${site.url}/mehsul/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
