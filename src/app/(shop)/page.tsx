import type { Metadata } from "next";
import { CategoryOverview } from "@/components/home/category-overview";
import { Hero } from "@/components/home/hero";
import { site } from "@/config/site";
import { getCategoryTree } from "@/lib/categories";
import { getShelfProducts } from "@/lib/shelf";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  inLanguage: "az",
  description: site.description,
};

export default async function HomePage() {
  const [categories, products] = await Promise.all([getCategoryTree(), getShelfProducts()]);

  return (
    <main id="mezmun">
      <script
        type="application/ld+json"
        // "<" kodlanır ki, mətn <script> teqini bağlaya bilməsin (XSS)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero products={products} />
      <CategoryOverview categories={categories} />
    </main>
  );
}
