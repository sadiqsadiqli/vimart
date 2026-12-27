import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCurrentUser } from "@/features/auth/auth";
import { getCart } from "@/features/cart/cart";
import { getAddresses, getRates, getRegionGroups } from "@/features/checkout/queries";
import { formatAzn } from "@/lib/money";

export const metadata: Metadata = { title: "Sifarişin rəsmiləşdirilməsi" };

export default async function CheckoutPage() {
  const [cart, user, regionGroups, rates] = await Promise.all([getCart(), getCurrentUser(), getRegionGroups(), getRates()]);
  if (!cart || cart.items.length === 0 || cart.hasProblem) redirect("/sebet");

  const addresses = user ? await getAddresses(user.id) : [];
  addresses.sort((a, b) => Number(b.id === user?.defaultAddressId) - Number(a.id === user?.defaultAddressId));

  return (
    <main id="mezmun" className="container-page py-8 lg:py-10">
      <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">Sifarişin rəsmiləşdirilməsi</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        {user ? (
          "Sifariş hesabınızda görünəcək."
        ) : (
          <>
            Qeydiyyatsız davam edə bilərsiniz. Hesabınız varsa,{" "}
            <Link href="/giris?next=/sifaris" className="font-semibold text-primary underline underline-offset-4">daxil olun</Link>.
          </>
        )}
      </p>
      <CheckoutForm idempotencyKey={randomUUID()} subtotal={cart.subtotal} regionGroups={regionGroups} rates={rates} user={user && { name: user.name, phone: user.phone }} addresses={addresses}>
        <h2 className="text-xl font-extrabold tracking-tight">Sifariş</h2>
        <ul className="mt-3 space-y-2">
          {cart.items.map((line) => (
            <li key={line.variantId} className="flex justify-between gap-4">
              <span>
                {line.name}
                <span className="block text-sm text-muted-foreground">{[line.label, `${line.quantity} ədəd`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="shrink-0 font-semibold">{formatAzn(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <Link href="/sebet" className="mt-2 inline-block py-1 font-semibold text-primary underline underline-offset-4">Səbəti dəyiş</Link>
      </CheckoutForm>
    </main>
  );
}
