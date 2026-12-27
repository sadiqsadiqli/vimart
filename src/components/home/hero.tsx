import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { formatAzn } from "@/lib/money";
import type { ProductCardData } from "@/features/catalog/queries";
import { keepUnits } from "@/lib/text";
import { cn } from "@/lib/utils";

/** Hero: sloqan və altında mağaza rəfi. Qiymətlər rəf etiketlərində göstərilir. */
export function Hero({ products }: { products: ProductCardData[] }) {
  return (
    <section className="on-dark overflow-hidden bg-primary text-primary-foreground">
      <div className="container-page grid gap-6 pt-10 pb-8 lg:grid-cols-[1fr_22rem] lg:items-end lg:pt-16 lg:pb-10">
        <h1 className="max-w-[11ch] text-[clamp(2.75rem,8.5vw,6rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
          {site.slogan}
        </h1>
        <div className="lg:pb-2">
          <p className="max-w-[42ch] text-lg text-[#d3def0]">
            Çaydan noutbuka, uşaq paltarından tavaya qədər. Bakıya, Naxçıvana və bütün rayonlara çatdırılma.
          </p>
          <Button asChild variant="accent" size="lg" className="mt-5">
            <a href="#kateqoriyalar">Kateqoriyalara bax</a>
          </Button>
        </div>
      </div>
      <Shelf products={products} />
    </section>
  );
}

function Shelf({ products }: { products: ProductCardData[] }) {
  return (
    <ul
      aria-label="Rəfdəki məhsullar"
      className="relative flex snap-x overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {products.map((product) => (
        <li key={product.slug} className="min-w-40 flex-1 snap-start">
          <Link href={`/mehsul/${product.slug}`} className="flex h-full flex-col -outline-offset-4">
            <ProductImage src={product.image} alt="" sizes="9rem" eager className="mx-auto h-36 w-auto lg:h-40" />
            {/* Rəfin qabaq kənarı: yanaşı sətirlər birləşib fasiləsiz xətt yaradır */}
            <span className="block h-3 bg-shelf" />
            <span className="flex flex-1 bg-primary-deep px-1.5 pb-6">
              <PriceLabel {...product} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Endirimli məhsulun etiketi sarı, adi məhsulunku ağdır. */
function PriceLabel({ name, price, oldPrice, isFrom }: ProductCardData) {
  return (
    <span
      className={cn(
        "-mt-1 flex w-full flex-col rounded-b-sm px-2.5 pt-2 pb-2.5 text-accent-foreground",
        oldPrice ? "bg-accent" : "bg-background",
      )}
    >
      <span className="line-clamp-2 min-h-[2.5em] text-sm leading-tight">{keepUnits(name)}</span>
      <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-xl font-extrabold tracking-tight">{formatAzn(price)}{isFrom && <span className="text-sm font-semibold tracking-normal">-dan</span>}</span>
        {oldPrice && (
          <s className="text-sm">
            <span className="sr-only">Əvvəlki qiymət: </span>
            {formatAzn(oldPrice)}
          </s>
        )}
      </span>
    </span>
  );
}
