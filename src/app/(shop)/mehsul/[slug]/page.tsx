import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ProductCarousel } from "@/components/product/product-carousel";
import { ProductView } from "@/components/product/product-view";
import { Rating } from "@/components/product/rating";
import { site } from "@/config/site";
import { getProduct, getSimilarProducts, type ProductDetail } from "@/features/catalog/queries";
import { sizeLabel } from "@/features/catalog/variants";
import { keepUnits, toJsonLd } from "@/lib/text";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ variant?: string | string[] }> };

const specsSchema = z.array(z.object({ label: z.string(), value: z.string() })).catch([]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Səhifə tapılmadı" };
  const title = product.seoTitle ?? product.name;
  const description = product.seoDescription ?? product.description;
  return { title, description, alternates: { canonical: `/mehsul/${product.slug}` }, openGraph: { title, description } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const { variant } = await searchParams;
  const similar = await getSimilarProducts(product);
  const { category, brand } = product;
  const specs = specsSchema.parse(product.specs);

  return (
    <main id="mezmun" className="pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(productJsonLd(product)) }} />
      <div className="container-page pt-4 pb-10">
        <Breadcrumbs
          items={[
            ...(category.parent ? [{ name: category.parent.name, href: `/kateqoriya/${category.parent.slug}` }] : []),
            { name: category.name, href: `/kateqoriya/${category.slug}` },
            { name: product.name, href: `/mehsul/${product.slug}` },
          ]}
        />
        <ProductView
          key={product.id}
          product={{ name: product.name, images: product.images, variants: product.variants }}
          initialSku={typeof variant === "string" ? variant : undefined}
          header={
            <>
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight lg:text-4xl">{keepUnits(product.name)}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                {brand && (
                  <Link href={`/kataloq?brend=${brand.slug}`} className="py-1 text-primary underline underline-offset-4">{brand.name}</Link>
                )}
                <Rating value={product.ratingAvg} count={product.ratingCount} />
              </div>
            </>
          }
        >
          <p className="mt-6 max-w-prose text-lg">{product.description}</p>
          {specs.length > 0 && (
            <dl className="mt-5 max-w-prose">
              {specs.map((spec) => (
                <div key={spec.label} className="flex justify-between gap-6 border-t py-2.5">
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd className="text-right font-semibold">{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </ProductView>

        {product.reviews.length > 0 && (
          <section className="mt-14 max-w-prose">
            <h2 className="text-2xl font-extrabold tracking-tight">Rəylər</h2>
            <ul className="mt-3">
              {product.reviews.map((review) => (
                <li key={review.id} className="border-t py-4">
                  <p className="flex flex-wrap gap-x-3">
                    <span className="font-semibold">{review.user.name ?? "İstifadəçi"}</span>
                    <span className="text-muted-foreground">5-dən {review.rating}</span>
                  </p>
                  {review.comment && <p className="mt-1">{review.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <ProductCarousel title="Oxşar məhsullar" products={similar} />
    </main>
  );
}

/** Rəylər demo olduğu üçün aggregateRating bilərəkdən verilmir. */
function productJsonLd(product: ProductDetail) {
  const url = `${site.url}/mehsul/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((image) => new URL(image.url, site.url).href),
    ...(product.brand && { brand: { "@type": "Brand", name: product.brand.name } }),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      name: [product.name, v.color, sizeLabel(v)].filter(Boolean).join(", "),
      sku: v.sku,
      url: `${url}?variant=${v.sku}`,
      price: (v.price / 100).toFixed(2),
      priceCurrency: "AZN",
      availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`,
    })),
  };
}
