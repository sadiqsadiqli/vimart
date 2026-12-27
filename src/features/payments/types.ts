import type { PaymentProvider } from "@/generated/prisma/enums";

export type PaymentSessionInput = { paymentId: string; orderNumber: number; amount: number; currency: string; returnPath: string };

export type PaymentEventInput = {
  /** Şlüzdə bildirişin unikal nömrəsi (təkrar bildirişi tanımaq üçün) */
  eventId: string;
  type: string;
  providerRef: string;
  status: "PAID" | "FAILED";
  amount: number;
  currency: string;
  failureReason?: string;
};

/**
 * Bütün ödəniş şlüzləri bu interfeysi yerinə yetirir. Yeni bank əlavə etmək:
 * 1) bu interfeyslə adapter yazmaq, 2) registry.ts-də qeyd etmək.
 */
export interface PaymentGateway {
  id: PaymentProvider;
  /** Şlüzdə ödəniş yaradır, müştərinin yönləndiriləcəyi ünvanı qaytarır */
  createSession(input: PaymentSessionInput): Promise<{ providerRef: string; redirectUrl: string }>;
  /** İmzanı yoxlayır. İmza yanlışdırsa null */
  parseWebhook(rawBody: string, headers: Headers): PaymentEventInput | null;
}
