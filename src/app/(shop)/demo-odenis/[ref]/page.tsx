import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatOrderNumber } from "@/features/orders/queries";
import { completeDemoPaymentAction } from "@/features/payments/actions";
import { db } from "@/lib/db";
import { formatAzn } from "@/lib/money";

export const metadata: Metadata = { title: "Demo ödəniş", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Bankın ödəniş səhifəsinin yerini tutur. Bilərəkdən kart sahəsi yoxdur. */
export default async function DemoPaymentPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const payment = await db.payment.findUnique({
    where: { provider_providerRef: { provider: "MOCK", providerRef: ref } },
    select: { status: true, amount: true, order: { select: { number: true, accessToken: true } } },
  });
  if (!payment) notFound();
  if (payment.status !== "PENDING") redirect(`/sifaris/${payment.order.accessToken}`);

  return (
    <main id="mezmun" className="container-page max-w-xl py-12 lg:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight">Demo ödəniş</h1>
      <p className="mt-2 text-lg text-muted-foreground">Real saytda burada bankın səhifəsi açılır. Demoda pul çıxılmır və kart məlumatı istənilmir.</p>
      <div className="mt-6 rounded-lg bg-secondary p-6">
        <p>Sifariş {formatOrderNumber(payment.order.number)}</p>
        <p className="text-4xl font-extrabold tracking-tight">{formatAzn(payment.amount)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <form action={completeDemoPaymentAction.bind(null, ref, true)}>
            <SubmitButton variant="accent" size="lg" pendingText="Göndərilir">Ödənişi təsdiqlə</SubmitButton>
          </form>
          <form action={completeDemoPaymentAction.bind(null, ref, false)}>
            <SubmitButton variant="outline" size="lg" pendingText="Göndərilir">Rədd et</SubmitButton>
          </form>
        </div>
      </div>
    </main>
  );
}
