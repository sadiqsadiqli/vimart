"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { setQuantityAction } from "@/features/cart/actions";
import type { CartLine } from "@/features/cart/cart";
import { MAX_PER_ITEM } from "@/features/cart/rules";
import { formatAzn } from "@/lib/money";
import { keepUnits } from "@/lib/text";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./quantity-stepper";

export function CartRow({ line }: { line: CartLine }) {
  const [isPending, startTransition] = useTransition();
  const update = (quantity: number) => startTransition(() => setQuantityAction(line.variantId, quantity));

  return (
    <li className={cn("flex gap-4 border-t py-5", isPending && "opacity-60")}>
      <span className="w-20 shrink-0 self-start rounded-md bg-secondary p-2.5 sm:w-24">
        <ProductImage src={line.image} alt="" sizes="6rem" />
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-40 flex-1">
          <h2 className="leading-snug font-bold">
            <Link href={`/mehsul/${line.slug}?variant=${line.sku}`} className="hover:underline">{keepUnits(line.name)}</Link>
          </h2>
          {line.label && <p className="text-muted-foreground">{line.label}</p>}
          <p className="text-sm text-muted-foreground">Birinin qiyməti: {formatAzn(line.price)}</p>
          {line.quantity > line.available && (
            <p className="mt-1 font-semibold text-destructive">
              {line.available === 0 ? "Stokda yoxdur. Sifariş üçün səbətdən silin." : `Stokda yalnız ${line.available} ədəd qalıb. Sayı azaldın.`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {line.available > 0 && (
            <QuantityStepper value={line.quantity} max={Math.min(line.available, MAX_PER_ITEM)} label={line.name} disabled={isPending} onChange={update} />
          )}
          <Button variant="ghost" size="icon" aria-label={`${line.name}: səbətdən sil`} disabled={isPending} onClick={() => update(0)}>
            <Trash2 aria-hidden />
          </Button>
        </div>
        <p className="w-full text-lg font-extrabold sm:w-28 sm:text-right">{formatAzn(line.lineTotal)}</p>
      </div>
    </li>
  );
}
