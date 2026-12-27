import { getGateway } from "@/features/payments/registry";
import { handlePaymentEvent } from "@/features/payments/service";

const MAX_BODY = 64 * 1024;

/**
 * Bankın ödəniş bildirişi: POST /api/payments/webhook/mock
 * 2xx: qəbul olundu. 5xx: bank bir az sonra təkrar göndərməlidir.
 */
export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const gateway = getGateway((await params).provider);
  if (!gateway) return Response.json({ error: "unknown_provider" }, { status: 404 });

  // İmza xam mətn üzərindədir, ona görə JSON kimi yox, mətn kimi oxunur
  const body = await request.text();
  if (body.length > MAX_BODY) return Response.json({ error: "too_large" }, { status: 413 });
  const event = gateway.parseWebhook(body, request.headers);
  if (!event) return Response.json({ error: "invalid_signature" }, { status: 401 });

  try {
    const result = await handlePaymentEvent(gateway.id, event);
    if (result === "unknown_payment" || result === "amount_mismatch") console.warn("payment webhook:", result, event.providerRef);
    return Response.json({ result });
  } catch (error) {
    console.error("payment webhook:", error);
    return Response.json({ error: "temporary_failure" }, { status: 500 });
  }
}
