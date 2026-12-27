import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/catalog-view";
import { ProductCarousel } from "@/components/product/product-carousel";
import { parseFilters, type RawSearchParams } from "@/features/catalog/filters";
import { getBestSellers, getCatalog } from "@/features/catalog/queries";
import { searchProductIds } from "@/features/catalog/search";

export const metadata: Metadata = { title: "Axtarış" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const ids = await searchProductIds(q);

  if (ids.length === 0) {
    return (
      <main id="mezmun" className="pb-8">
        <div className="container-page pt-10 pb-4">
          <h1 className="text-3xl font-extrabold tracking-tight break-words lg:text-4xl">
            {q ? `“${q}” üzrə məhsul tapılmadı` : "Nə axtarırsınız?"}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {q ? "Daha qısa söz və ya başqa ad yazın, məsələn “çay” və ya “telefon”." : "Yuxarıdakı sətrə məhsul və ya brend adı yazın."}
          </p>
        </div>
        <ProductCarousel title="Çox satılanlar" products={await getBestSellers()} moreHref="/kataloq" />
      </main>
    );
  }

  const filters = parseFilters(params);
  const result = await getCatalog({ type: "search", ids }, filters);
  return <CatalogView title={`Axtarış: ${q}`} crumbs={[{ name: "Axtarış", href: "/axtaris" }]} path="/axtaris" q={q} filters={filters} result={result} />;
}
