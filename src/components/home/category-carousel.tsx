import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { Carousel } from "@/components/ui/carousel";
import { getCategoryTiles } from "@/lib/categories";

export async function CategoryCarousel() {
  const tiles = await getCategoryTiles();
  return (
    <section id="kateqoriyalar" className="container-page scroll-mt-28 pt-12 pb-8 lg:pt-14">
      <Carousel title="Kateqoriyalar" itemClassName="w-32 lg:w-40">
        {tiles.map((tile) => (
          <Link key={tile.slug} href={`/kateqoriya/${tile.slug}`} className="group block text-center leading-snug font-semibold">
            <span className="mb-2 flex aspect-square items-end justify-center overflow-hidden rounded-full bg-secondary px-6 pt-4 lg:px-8">
              <ProductImage src={tile.image} alt="" sizes="10rem" />
            </span>
            <span className="group-hover:underline">{tile.name}</span>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
