"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { useCartUi } from "@/features/cart/store";

/** "Səbətə əlavə olundu" bildirişi. 6 saniyədən sonra bağlanır. */
export function AddedNotice() {
  const { added, hideAdded } = useCartUi();

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(hideAdded, 6000);
    return () => clearTimeout(timer);
  }, [added, hideAdded]);

  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:w-96">
      {added && (
        <div className="flex items-center gap-3 rounded-lg border bg-popover p-3 shadow-xl shadow-primary/20">
          <span className="w-14 shrink-0 rounded-md bg-secondary p-1.5">
            <ProductImage src={added.image} alt="" sizes="3.5rem" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Səbətə əlavə olundu</p>
            <p className="truncate text-sm text-muted-foreground">
              {[added.name, added.label].filter(Boolean).join(", ")} ({added.inCart} ədəd)
            </p>
            <Link href="/sebet" onClick={hideAdded} className="inline-block py-1 font-semibold text-primary underline underline-offset-4">
              Səbətə keç
            </Link>
          </div>
          <Button variant="ghost" size="icon" aria-label="Bildirişi bağla" onClick={hideAdded} className="self-start">
            <X aria-hidden />
          </Button>
        </div>
      )}
    </div>
  );
}
