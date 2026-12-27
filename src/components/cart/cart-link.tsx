"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useCartUi } from "@/features/cart/store";

/** Header-dəki səbət. Say serverdən gəlir, əlavə edəndə dərhal yenilənir. */
export function CartLink({ serverCount }: { serverCount: number }) {
  const { count, setCount } = useCartUi();
  const shown = count ?? serverCount;

  // Server yeni say göndərəndə müvəqqəti dəyər silinir
  useEffect(() => setCount(null), [serverCount, setCount]);

  return (
    <Button asChild variant="ghost" className="relative w-11 px-0 lg:w-auto lg:px-3">
      <Link href="/sebet">
        <ShoppingCart aria-hidden />
        <span className="sr-only lg:not-sr-only">Səbət</span>
        {shown > 0 && (
          <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground tabular-nums lg:static">
            {shown > 99 ? "99+" : shown}
            <span className="sr-only"> məhsul</span>
          </span>
        )}
      </Link>
    </Button>
  );
}
