import type { Metadata } from "next";
import Link from "next/link";
import { CartRow } from "@/components/cart/cart-row";
import { ProductCarousel } from "@/components/product/product-carousel";
import { Button } from "@/components/ui/button";
import { getCart } from "@/features/cart/cart";
import { getBestSellers } from "@/features/catalog/queries";
import { formatAzn } from "@/lib/money";

export const metadata: Metadata = { title: "Səbət" };

export default async function CartPage() {
  const cart = await getCart();

  if (!cart || cart.items.length === 0) {
    return (
      <main id="mezmun" className="pb-8">
        <div className="container-page pt-10 pb-4">
          <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">Səbət boşdur</h1>
          <p className="mt-2 text-lg text-muted-foreground">Məhsul səhifəsində “Səbətə at” düyməsini basın, burada görünəcək.</p>
          <Button asChild className="mt-5">
            <Link href="/kataloq">Məhsullara bax</Link>
          </Button>
        </div>
        <ProductCarousel title="Çox satılanlar" products={await getBestSellers()} />
      </main>
    );
  }

  return (
    <main id="mezmun" className="container-page py-8 lg:grid lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14 lg:py-10">
      <div>
        <h1 className="mb-5 text-3xl font-extrabold tracking-tight lg:text-4xl">Səbət</h1>
        <ul className="border-b">
          {cart.items.map((line) => (
            <CartRow key={line.variantId} line={line} />
          ))}
        </ul>
      </div>
      <section aria-label="Yekun" className="mt-8 rounded-lg bg-secondary p-6 lg:sticky lg:top-24 lg:mt-0">
        <p className="flex items-baseline justify-between gap-4">
          <span>{cart.count} məhsul</span>
          <span className="text-2xl font-extrabold">{formatAzn(cart.subtotal)}</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Çatdırılma haqqı ünvanı seçəndə hesablanır.</p>
        {cart.hasProblem ? (
          <p className="mt-5 font-semibold text-destructive">Sifariş vermək üçün stokda çatmayan məhsulları düzəldin.</p>
        ) : (
          <Button asChild variant="accent" size="lg" className="mt-5 w-full">
            <Link href="/sifaris">Sifarişi rəsmiləşdir</Link>
          </Button>
        )}
      </section>
    </main>
  );
}
