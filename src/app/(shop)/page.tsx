import type { Metadata } from "next";
import { CategoryCarousel } from "@/components/home/category-carousel";
import { Hero } from "@/components/home/hero";
import { ProductCarousel } from "@/components/product/product-carousel";
import { site } from "@/config/site";
import { getBestSellers, getDailyDeals, getShelfProducts } from "@/features/catalog/queries";
import { toJsonLd } from "@/lib/text";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  inLanguage: "az",
  description: site.description,
  potentialAction: {
    "@type": "SearchAction",
    target: `${site.url}/axtaris?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default async function HomePage() {
  const [shelf, deals, bestSellers] = await Promise.all([getShelfProducts(), getDailyDeals(new Date()), getBestSellers()]);

  return (
    <main id="mezmun" className="pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <Hero products={shelf} />
      <CategoryCarousel />
      <ProductCarousel title="Günün endirimləri" products={deals} moreHref="/kataloq?endirim=1" />
      <ProductCarousel title="Çox satılanlar" products={bestSellers} moreHref="/kataloq" />
    </main>
  );
}
