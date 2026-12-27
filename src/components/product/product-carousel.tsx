import Link from "next/link";
import { Carousel } from "@/components/ui/carousel";
import type { ProductCardData } from "@/features/catalog/queries";
import { ProductCard } from "./product-card";

type Props = { title: string; products: ProductCardData[]; moreHref?: string };

export function ProductCarousel({ title, products, moreHref }: Props) {
  if (products.length === 0) return null;
  return (
    <section className="container-page py-8 lg:py-10">
      <Carousel
        title={title}
        itemClassName="w-40 sm:w-48 lg:w-52"
        action={
          moreHref && (
            <Link href={moreHref} className="py-2 font-semibold text-primary underline underline-offset-4">
              Hamısına bax
            </Link>
          )
        }
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>
    </section>
  );
}
