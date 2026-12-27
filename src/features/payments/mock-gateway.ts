import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { hmac, safeEqual } from "@/lib/secret";
import type { PaymentGateway } from "./types";

const TOLERANCE_MS = 5 * 60_000;

const eventSchema = z.object({
  eventId: z.string().min(1).max(100),
  type: z.string().max(50),
  providerRef: z.string().min(1).max(100),
  status: z.enum(["PAID", "FAILED"]),
  amount: z.number().int().positive(),
  currency: z.string().length(3),
  failureReason: z.string().max(200).optional(),
});

/** Demo şlüzü: kart məlumatı istəmir, amma real bank kimi imzalı webhook göndərir. */
export const mockGateway: PaymentGateway = {
  id: "MOCK",

  async createSession() {
    const providerRef = `demo_${randomUUID()}`;
    return { providerRef, redirectUrl: `/demo-odenis/${providerRef}` };
  },

  parseWebhook(rawBody, headers) {
    const timestamp = headers.get("x-demo-timestamp") ?? "";
    const signature = headers.get("x-demo-signature") ?? "";
    // Köhnə bildirişin təkrar göndərilməsinin qarşısını alır (NaN da rədd olunur)
    if (!(Math.abs(Date.now() - Number(timestamp)) < TOLERANCE_MS)) return null;
    if (!safeEqual(signature, sign(timestamp, rawBody))) return null;
    try {
      return eventSchema.parse(JSON.parse(rawBody));
    } catch {
      return null;
    }
  },
};

function sign(timestamp: string, body: string): string {
  return hmac("mock-webhook", `${timestamp}.${body}`);
}

/** Demo "bankın" göndərdiyi bildiriş */
export function buildMockWebhook(event: Omit<z.input<typeof eventSchema>, "eventId" | "type">) {
  const body = JSON.stringify({ ...event, eventId: randomUUID(), type: `payment.${event.status.toLowerCase()}` });
  const timestamp = String(Date.now());
  return { body, headers: { "content-type": "application/json", "x-demo-timestamp": timestamp, "x-demo-signature": sign(timestamp, body) } };
}
