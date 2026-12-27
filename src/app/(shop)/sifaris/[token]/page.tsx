import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { OrderSteps } from "@/components/checkout/order-steps";
import { ProductImage } from "@/components/product/product-image";
import { SubmitButton } from "@/components/ui/submit-button";
import { deliveryMethodNames, paymentMethodNames } from "@/features/checkout/delivery";
import { cancelOrderAction } from "@/features/orders/actions";
import { formatOrderNumber, getOrder } from "@/features/orders/queries";
import { cancelExpiredOrders } from "@/features/orders/service";
import { payOrderAction } from "@/features/payments/actions";
import { formatDateTime } from "@/lib/dates";
import { formatAzn } from "@/lib/money";
import { formatPhone } from "@/lib/phone";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = { title: "Sifariş", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params }: Props) {
  const { token } = await params;
  await cancelExpiredOrders();
  const order = await getOrder(token);
  if (!order) notFound();

  const isPaid = order.payments.some((p) => p.status === "PAID");
  const lastPayment = order.payments[0];
  const isOpen = order.status === "PENDING" && !isPaid;
  const needsPayment = isOpen && order.paymentMethod === "ONLINE_CARD";

  return (
    <main id="mezmun" className="container-page max-w-4xl py-8 lg:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">
        {order.status === "CANCELLED" ? "Sifariş ləğv edildi" : needsPayment ? "Sifariş ödəniş gözləyir" : "Sifariş qəbul olundu"}
      </h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Nömrə: <strong className="text-foreground">{formatOrderNumber(order.number)}</strong>, {formatDateTime(order.createdAt)}
      </p>

      {needsPayment && (
        <div className="mt-6 rounded-lg bg-secondary p-6">
          {lastPayment?.status === "FAILED" && <p className="mb-2 font-semibold text-destructive">Ödəniş keçmədi. Yenidən cəhd edin.</p>}
          <p>Məhsullar sizin üçün 30 dəqiqə saxlanılır. Ödəniş olmasa, sifariş ləğv olunacaq.</p>
          <form action={payOrderAction.bind(null, token)} className="mt-4">
            <SubmitButton variant="accent" size="lg" pendingText="Açılır">{formatAzn(order.total)} ödə</SubmitButton>
          </form>
        </div>
      )}

      {order.status !== "CANCELLED" && (
        <div className="mt-8">
          <OrderSteps status={order.status} />
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="text-xl font-extrabold tracking-tight">Məhsullar</h2>
          <ul className="mt-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 border-t py-3">
                <span className="w-14 shrink-0 rounded-md bg-secondary p-1.5">
                  <ProductImage src={item.imageUrl} alt="" sizes="3.5rem" />
                </span>
                <span className="flex-1">
                  {item.productName}
                  <span className="block text-sm text-muted-foreground">{[item.variantLabel, `${item.quantity} ədəd`].filter(Boolean).join(", ")}</span>
                </span>
                <span className="font-semibold">{formatAzn(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t pt-4">
            <Total label="Çatdırılma" value={order.deliveryFee === 0 ? "Pulsuz" : formatAzn(order.deliveryFee)} />
            <Total label="Cəmi" value={<strong className="text-xl font-extrabold">{formatAzn(order.total)}</strong>} />
          </dl>
        </section>

        <section>
          <h2 className="text-xl font-extrabold tracking-tight">Çatdırılma və ödəniş</h2>
          <dl className="mt-3 space-y-4 border-t pt-4">
            <Info label="Alıcı">{order.customerName}<br />{formatPhone(order.customerPhone)}</Info>
            <Info label="Ünvan">{order.regionName}<br />{order.addressLine}{order.landmark && <><br />Oriyentir: {order.landmark}</>}</Info>
            {order.status !== "CANCELLED" && order.deliveryFrom && order.deliveryTo && (
              <Info label={`${deliveryMethodNames[order.deliveryMethod]} çatdırılma`}>{formatDateTime(order.deliveryFrom)} ilə {formatDateTime(order.deliveryTo)} arası</Info>
            )}
            <Info label="Ödəniş">
              {paymentMethodNames[order.paymentMethod]}
              {isPaid && <span className="font-semibold text-[#1f6b42]">, ödənilib</span>}
            </Info>
          </dl>
        </section>
      </div>

      {isOpen && (
        <form action={cancelOrderAction.bind(null, token)} className="mt-10">
          <SubmitButton variant="outline" pendingText="Ləğv olunur">Sifarişi ləğv et</SubmitButton>
        </form>
      )}
      <p className="mt-6 text-sm text-muted-foreground">Bu səhifənin linki ilə sifarişin vəziyyətinə istənilən vaxt baxa bilərsiniz. Linki başqasına göndərməyin.</p>
    </main>
  );
}

function Total({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex items-baseline justify-between"><dt>{label}</dt><dd>{value}</dd></div>;
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-sm text-muted-foreground">{label}</dt><dd>{children}</dd></div>;
}
