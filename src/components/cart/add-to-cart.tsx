"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { addToCartAction } from "@/features/cart/actions";
import { MAX_PER_ITEM } from "@/features/cart/rules";
import { useCartUi } from "@/features/cart/store";
import { QuantityStepper } from "./quantity-stepper";

type Props = { variantId: string; stock: number; name: string; label: string; image: string | null };

/** Variant dəyişəndə `key` ilə sıfırlanır. */
export function AddToCart({ variantId, stock, name, label, image }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const showAdded = useCartUi((s) => s.showAdded);

  const add = () =>
    startTransition(async () => {
      setError(undefined);
      try {
        const { inCart } = await addToCartAction(variantId, quantity);
        if (inCart === 0) setError("Bu variant artıq stokda yoxdur.");
        else showAdded({ name, label, image, inCart });
      } catch {
        setError("Əlavə olunmadı. İnternet bağlantısını yoxlayıb təkrar basın.");
      }
    });

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-3">
        {stock > 0 && <QuantityStepper value={quantity} max={Math.min(stock, MAX_PER_ITEM)} label={name} onChange={setQuantity} />}
        <Button size="lg" variant="accent" disabled={stock === 0 || isPending} onClick={add} className="min-w-44 flex-1 sm:max-w-72">
          {isPending ? "Əlavə olunur" : "Səbətə at"}
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 font-semibold text-destructive">{error}</p>}
    </div>
  );
}
