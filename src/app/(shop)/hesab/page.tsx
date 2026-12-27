import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { logoutAction } from "@/features/auth/actions";
import { getCurrentUser } from "@/features/auth/auth";
import { deleteAddressAction, setDefaultAddressAction, updateNameAction } from "@/features/auth/profile-actions";
import { getAddresses } from "@/features/checkout/queries";
import { formatAddress } from "@/features/checkout/schema";
import { formatOrderNumber, getUserOrders, orderStatusNames } from "@/features/orders/queries";
import { formatDateTime } from "@/lib/dates";
import { formatAzn } from "@/lib/money";
import { formatPhone } from "@/lib/phone";

export const metadata: Metadata = { title: "Hesabım" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/giris?next=/hesab");
  const [orders, addresses] = await Promise.all([getUserOrders(user.id), getAddresses(user.id)]);

  return (
    <main id="mezmun" className="container-page py-8 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">{user.name ? `Salam, ${user.name}` : "Hesabım"}</h1>
          {user.phone && <p className="mt-1 text-muted-foreground">{formatPhone(user.phone)}</p>}
        </div>
        <form action={logoutAction}>
          <SubmitButton variant="outline">Çıxış</SubmitButton>
        </form>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-2xl font-extrabold tracking-tight">Sifarişlər</h2>
          {orders.length === 0 ? (
            <div className="mt-4">
              <p className="text-muted-foreground">Hələ sifariş yoxdur.</p>
              <Button asChild className="mt-4"><Link href="/kataloq">Məhsullara bax</Link></Button>
            </div>
          ) : (
            <ul className="mt-4 border-b">
              {orders.map((order) => (
                <li key={order.number} className="relative flex flex-wrap justify-between gap-x-6 gap-y-1 border-t py-4 hover:bg-secondary">
                  <div className="min-w-0 flex-1 basis-56">
                    <Link href={`/sifaris/${order.accessToken}`} className="font-bold after:absolute after:inset-0">{formatOrderNumber(order.number)}</Link>
                    <span className="text-muted-foreground">, {formatDateTime(order.createdAt)}</span>
                    <p className="truncate text-sm text-muted-foreground">{order.items.map((i) => `${i.productName} (${i.quantity})`).join(", ")}</p>
                  </div>
                  <p className="text-right"><strong>{formatAzn(order.total)}</strong><br /><span className="text-sm">{orderStatusNames[order.status]}</span></p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-extrabold tracking-tight">Ad və soyad</h2>
            <form action={updateNameAction} className="mt-4 flex items-end gap-3">
              <Field key={user.name} label="Sizə necə müraciət edək" name="name" autoComplete="name" maxLength={100} defaultValue={user.name ?? ""} className="flex-1" />
              <SubmitButton>Yadda saxla</SubmitButton>
            </form>
          </section>
          <section>
            <h2 className="text-2xl font-extrabold tracking-tight">Ünvanlar</h2>
            {addresses.length === 0 ? (
              <p className="mt-3 text-muted-foreground">Sifariş verəndə “Bu ünvanı yadda saxla” seçin, burada görünəcək.</p>
            ) : (
              <ul className="mt-4 border-b">
                {addresses.map((address) => (
                  <li key={address.id} className="border-t py-4">
                    <p className="font-semibold">{formatAddress(address)}</p>
                    <p className="text-sm text-muted-foreground">
                      {[address.region.parent?.name, address.region.name].filter(Boolean).join(", ")}
                      {address.id === user.defaultAddressId && ". Əsas ünvan"}
                    </p>
                    <div className="mt-1 -ml-3 flex flex-wrap">
                      {address.id !== user.defaultAddressId && (
                        <form action={setDefaultAddressAction.bind(null, address.id)}>
                          <SubmitButton variant="ghost" className="px-3">Əsas et</SubmitButton>
                        </form>
                      )}
                      <form action={deleteAddressAction.bind(null, address.id)}>
                        <SubmitButton variant="ghost" className="px-3 text-destructive">Sil</SubmitButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
