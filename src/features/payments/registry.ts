import "server-only";
import { mockGateway } from "./mock-gateway";
import type { PaymentGateway } from "./types";

/** Webhook ünvanındakı ad → adapter. Məs. gələcəkdə: epoint, payriff, kapital */
const gateways: Record<string, PaymentGateway> = {
  mock: mockGateway,
};

export function getGateway(name: string): PaymentGateway | null {
  return Object.hasOwn(gateways, name) ? (gateways[name] ?? null) : null;
}

/** Yeni ödənişlər üçün istifadə olunan şlüz */
export const activeGateway = mockGateway;
