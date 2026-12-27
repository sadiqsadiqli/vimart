"use client";

import { useState } from "react";
import { AddToCart } from "@/components/cart/add-to-cart";
import type { ProductDetail } from "@/features/catalog/queries";
import { sizeGroupName, sizeLabel, variantForColor } from "@/features/catalog/variants";
import { discountPercent } from "@/lib/money";
import { cn } from "@/lib/utils";
import { PriceTag } from "./price-tag";
import { ProductImage } from "./product-image";

type Variant = ProductDetail["variants"][number];
type Props = { product: Pick<ProductDetail, "name" | "images" | "variants">; initialSku?: string; header: React.ReactNode; children: React.ReactNode };

/** Qalereya və variant seçimi. Seçim ünvana yazılır (?variant=SKU) ki, link paylaşıla bilsin. */
export function ProductView({ product, initialSku, header, children }: Props) {
  const { variants, images } = product;
  const [selectedSku, setSelectedSku] = useState(initialSku ?? variants.find((v) => v.stock > 0)?.sku);
  // Stok serverdən yenilənə bilər, ona görə vəziyyətdə variantın özü yox, kodu saxlanılır
  const selected: Variant | undefined = variants.find((v) => v.sku === selectedSku) ?? variants[0];
  const [imageIndex, setImageIndex] = useState(0);
  if (!selected) return null;

  const select = (variant: Variant) => {
    if (variant.color !== selected.color) setImageIndex(0);
    setSelectedSku(variant.sku);
    window.history.replaceState(null, "", `?variant=${encodeURIComponent(variant.sku)}`);
  };

  // Şəkil rəngin bir variantına bağlıdır, eyni rəngli bütün ölçülərdə göstərilir
  const colorIds = variants.filter((v) => v.color === selected.color).map((v) => v.id);
  const gallery = images.filter((image) => image.variantId === null || colorIds.includes(image.variantId));
  const current = gallery[imageIndex] ?? gallery[0];

  const colors = variants.filter((v, i) => v.color && variants.findIndex((o) => o.color === v.color) === i);
  const sizes = variants.filter((v) => v.color === selected.color && sizeLabel(v));
  const percent = discountPercent(selected.price, selected.compareAtPrice);

  return (
    <div className="mt-3 grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-start">
        <div className="flex-1 rounded-lg bg-secondary p-8 sm:p-12">
          <ProductImage src={current?.url ?? null} alt={current?.alt ?? product.name} sizes="(min-width: 1024px) 40vw, 90vw" eager className="mx-auto max-w-80" />
        </div>
        {gallery.length > 1 && (
          <ul aria-label="Şəkillər" className="flex gap-3 sm:flex-col">
            {gallery.map((image, i) => (
              <li key={image.url}>
                <button
                  type="button"
                  aria-label={`Şəkil ${i + 1}: ${image.alt}`}
                  aria-current={image === current}
                  onClick={() => setImageIndex(i)}
                  className={cn("block w-18 cursor-pointer rounded-md border-2 border-transparent bg-secondary p-2", image === current && "border-primary")}
                >
                  <ProductImage src={image.url} alt="" sizes="4.5rem" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        {header}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <PriceTag price={selected.price} oldPrice={selected.compareAtPrice} className="[&>span]:text-3xl" />
          {percent > 0 && <span className="font-semibold">{percent}% endirim</span>}
        </div>

        {colors.length > 0 && (
          <OptionGroup legend="Rəng" value={selected.color ?? ""}>
            {colors.map((v) => (
              <Option key={v.id} name="reng" checked={v.color === selected.color} onSelect={() => select(variantForColor(variants, v.color, selected))}>
                <span aria-hidden className="size-6 rounded-full border border-input" style={{ backgroundColor: v.colorHex ?? undefined }} />
                {v.color}
              </Option>
            ))}
          </OptionGroup>
        )}
        {sizes.length > 0 && (
          <OptionGroup legend={sizeGroupName(variants)} value={sizeLabel(selected) ?? ""}>
            {sizes.map((v) => (
              <Option key={v.id} name="olcu" checked={v.id === selected.id} soldOut={v.stock === 0} onSelect={() => select(v)}>
                {sizeLabel(v)}
              </Option>
            ))}
          </OptionGroup>
        )}

        <StockStatus stock={selected.stock} lowStockAt={selected.lowStockAt} />

        <AddToCart
          key={selected.id}
          variantId={selected.id}
          stock={selected.stock}
          name={product.name}
          label={[selected.color, sizeLabel(selected)].filter(Boolean).join(", ")}
          image={gallery[0]?.url ?? null}
        />
        {children}
        <p className="mt-6 text-sm text-muted-foreground">Məhsul kodu: {selected.sku}</p>
      </div>
    </div>
  );
}

function StockStatus({ stock, lowStockAt }: { stock: number; lowStockAt: number }) {
  return (
    <p role="status" className={cn("mt-6 font-semibold", stock === 0 ? "text-destructive" : "text-[#1f6b42]")}>
      {stock === 0 ? "Bu variant stokda yoxdur" : stock <= lowStockAt ? `Stokda son ${stock} ədəd` : "Stokda var"}
    </p>
  );
}

function OptionGroup({ legend, value, children }: { legend: string; value: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2">
        <span className="font-bold">{legend}:</span> {value}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

type OptionProps = { name: string; checked: boolean; soldOut?: boolean; onSelect: () => void; children: React.ReactNode };

function Option({ name, checked, soldOut, onSelect, children }: OptionProps) {
  return (
    <label
      className={cn(
        "relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-4 font-semibold hover:bg-secondary has-checked:border-primary has-checked:bg-secondary has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        soldOut && "border-dashed text-muted-foreground line-through",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
      {soldOut && <span className="sr-only">(stokda yoxdur)</span>}
    </label>
  );
}
