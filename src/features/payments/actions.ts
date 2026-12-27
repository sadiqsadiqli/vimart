"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { POST as webhook } from "@/app/api/payments/webhook/[provider]/route";
import { db } from "@/lib/db";
import { buildMockWebhook } from "./mock-gateway";
import { startPayment } from "./service";

const tokenSchema = z.uuid();

export async function payOrderAction(accessToken: string) {
  const token = tokenSchema.parse(accessToken);
  redirect((await startPayment(token)) ?? `/sifaris/${token}`);
}

/** Demo ödəniş səhifəsinin düymələri. Real layihədə bunu bank özü edir. */
export async function completeDemoPaymentAction(providerRef: string, approved: boolean) {
  const payment = await db.payment.findUnique({
    where: { provider_providerRef: { provider: "MOCK", providerRef: z.string().max(100).parse(providerRef) } },
    select: { amount: true, currency: true, order: { select: { accessToken: true } } },
  });
  if (!payment) redirect("/");

  const { body, headers } = buildMockWebhook({
    providerRef,
    status: approved ? "PAID" : "FAILED",
    amount: payment.amount,
    currency: payment.currency,
    failureReason: approved ? undefined : "Demo: ödəniş rədd edildi",
  });
  // Bildiriş real yolla gedir (imza yoxlaması daxil), sadəcə şəbəkəyə çıxmadan
  await webhook(new Request("http://demo.local/api/payments/webhook/mock", { method: "POST", body, headers }), {
    params: Promise.resolve({ provider: "mock" }),
  });
  redirect(`/sifaris/${payment.order.accessToken}`);
}
