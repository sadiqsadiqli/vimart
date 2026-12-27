import Link from "next/link";
import type { ProductCardData } from "@/features/catalog/queries";
import { keepUnits } from "@/lib/text";
import { cn } from "@/lib/utils";
import { PriceTag } from "./price-tag";
import { ProductImage } from "./product-image";
import { Rating } from "./rating";

/** Bütün kart kliklənir, amma ekran oxuyucusu üçün tək link məhsulun adıdır. */
export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="rounded-lg bg-secondary px-6 pt-6">
        <ProductImage
          src={product.image}
          alt=""
          sizes="(min-width: 1024px) 20vw, 50vw"
          className={cn("mx-auto max-w-40", !product.inStock && "opacity-45")}
        />
        {/* Rəfin kənarı */}
        <div className="-mx-6 h-2 rounded-b-lg bg-[#c5d3e8]" />
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <PriceTag price={product.price} oldPrice={product.oldPrice} isFrom={product.isFrom} />
        <h3 className="mt-1.5 leading-snug">
          <Link href={`/mehsul/${product.slug}`} className="group-hover:underline after:absolute after:inset-0">
            {keepUnits(product.name)}
          </Link>
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {product.brand}
          <Rating value={product.rating} count={product.ratingCount} />
        </div>
        {product.colors.length > 1 && (
          <ul aria-label="Rənglər" className="mt-2 flex gap-1.5">
            {product.colors.map((color) => (
              <li key={color.name} className="size-4 rounded-full border border-input" style={{ backgroundColor: color.hex }}>
                <span className="sr-only">{color.name}</span>
              </li>
            ))}
          </ul>
        )}
        {!product.inStock && <p className="mt-2 text-sm font-semibold text-destructive">Stokda yoxdur</p>}
      </div>
    </article>
  );
}
