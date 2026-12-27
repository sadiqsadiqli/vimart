import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog/catalog-view";
import { parseFilters, type RawSearchParams } from "@/features/catalog/filters";
import { getCatalog } from "@/features/catalog/queries";
import { getCategory } from "@/lib/categories";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<RawSearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return { title: "Səhifə tapılmadı" };
  return {
    title: category.name,
    description: `${category.name}: qiymətlər, endirimlər və stok vəziyyəti. Bakıya, Naxçıvana və rayonlara çatdırılma.`,
    // Filtrli ünvanlar təkrar məzmun sayılmasın
    alternates: { canonical: `/kateqoriya/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  const path = `/kateqoriya/${category.slug}`;
  const filters = parseFilters(await searchParams);
  const result = await getCatalog({ type: "category", slug: category.slug }, filters);
  const crumbs = [category.parent, category].flatMap((c) => (c ? [{ name: c.name, href: `/kateqoriya/${c.slug}` }] : []));

  return (
    <CatalogView title={category.name} crumbs={crumbs} path={path} filters={filters} result={result}>
      {category.children.length > 0 && (
        <ul aria-label="Alt kateqoriyalar" className="mt-3 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <li key={child.slug}>
              <Link href={`/kateqoriya/${child.slug}`} className="flex min-h-11 items-center rounded-md border border-input px-4 font-semibold hover:bg-secondary">
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </CatalogView>
  );
}
