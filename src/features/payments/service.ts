import "server-only";
import { lockOrder } from "@/features/orders/service";
import { db } from "@/lib/db";
import { activeGateway } from "./registry";
import type { PaymentEventInput, PaymentGateway } from "./types";

/** Onlayn ödəniş cəhdi yaradır və müştərinin gedəcəyi ünvanı qaytarır. Ödəmək mümkün deyilsə null. */
export async function startPayment(accessToken: string): Promise<string | null> {
  const found = await db.order.findUnique({ where: { accessToken }, select: { id: true } });
  if (!found) return null;

  const payment = await db.$transaction(async (tx) => {
    const order = await lockOrder(tx, found.id);
    const payable = order.status === "PENDING" && order.paymentMethod === "ONLINE_CARD" && !order.payments.some((p) => p.status === "PAID");
    if (!payable) return null;
    // Əvvəlki yarımçıq cəhd bağlanır, ödəniş yalnız yenisi ilə davam edir
    await tx.payment.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "CANCELLED" } });
    return tx.payment.create({
      data: { orderId: order.id, provider: activeGateway.id, method: "ONLINE_CARD", amount: order.total, currency: order.currency },
      select: { id: true, amount: true, currency: true, order: { select: { number: true } } },
    });
  });
  if (!payment) return null;

  const session = await activeGateway.createSession({
    paymentId: payment.id,
    orderNumber: payment.order.number,
    amount: payment.amount,
    currency: payment.currency,
    returnPath: `/sifaris/${accessToken}`,
  });
  await db.payment.update({ where: { id: payment.id }, data: { providerRef: session.providerRef } });
  return session.redirectUrl;
}

export type WebhookResult = "processed" | "duplicate" | "unknown_payment" | "amount_mismatch";

/** İmzası yoxlanmış bildirişi işləyir. Eyni bildiriş neçə dəfə gəlsə də, bir dəfə tətbiq olunur. */
export async function handlePaymentEvent(provider: PaymentGateway["id"], event: PaymentEventInput): Promise<WebhookResult> {
  return db.$transaction(async (tx) => {
    const inserted = await tx.paymentEvent.createMany({
      data: { provider, providerEventId: event.eventId, type: event.type, payload: { ...event } },
      skipDuplicates: true,
    });
    if (inserted.count === 0) return "duplicate";

    const eventKey = { provider_providerEventId: { provider, providerEventId: event.eventId } };
    const paymentKey = { provider_providerRef: { provider, providerRef: event.providerRef } };
    const found = await tx.payment.findUnique({ where: paymentKey, select: { orderId: true } });
    if (!found) return "unknown_payment";

    const order = await lockOrder(tx, found.orderId);
    const payment = await tx.payment.findUniqueOrThrow({ where: paymentKey });
    await tx.paymentEvent.update({ where: eventKey, data: { paymentId: payment.id, processedAt: new Date() } });
    if (payment.amount !== event.amount || payment.currency !== event.currency) return "amount_mismatch";

    if (event.status === "FAILED") {
      await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "FAILED", failureReason: event.failureReason ?? "Ödəniş rədd edildi" },
      });
      return "processed";
    }

    const alreadyPaid = order.payments.some((p) => p.status === "PAID");
    const paid = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["PENDING", "FAILED", "CANCELLED"] } },
      data: { status: "PAID", paidAt: new Date(), failureReason: null },
    });
    // Pul gəlib, amma sifariş artıq bağlıdır: menecer geri qaytarmalıdır
    if (paid.count === 1 && (order.status === "CANCELLED" || alreadyPaid)) {
      await tx.orderStatusHistory.create({
        data: { orderId: order.id, fromStatus: order.status, toStatus: order.status, note: "Artıq ödəniş gəlib, geri qaytarılmalıdır" },
      });
    }
    return "processed";
  });
}
