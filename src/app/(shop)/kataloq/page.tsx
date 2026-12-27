import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/catalog-view";
import { parseFilters, type RawSearchParams } from "@/features/catalog/filters";
import { getCatalog } from "@/features/catalog/queries";

export const metadata: Metadata = {
  title: "Bütün məhsullar",
  description: "VIMART kataloqu: ərzaq, elektronika, geyim, məişət texnikası və ev əşyaları.",
  alternates: { canonical: "/kataloq" },
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);
  const result = await getCatalog({ type: "all" }, filters);
  const title = filters.discount ? "Endirimlər" : "Bütün məhsullar";
  return <CatalogView title={title} crumbs={[{ name: title, href: "/kataloq" }]} path="/kataloq" filters={filters} result={result} />;
}
