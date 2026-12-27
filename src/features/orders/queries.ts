import "server-only";
import { cache } from "react";
import { z } from "zod";
import type { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

export const orderStatusNames: Record<OrderStatus, string> = {
  PENDING: "Gözləmədə",
  PREPARING: "Hazırlanır",
  WITH_COURIER: "Kuryerdə",
  DELIVERED: "Çatdırıldı",
  CANCELLED: "Ləğv edildi",
};

export const formatOrderNumber = (number: number) => `VM-${number}`;

/** Sifariş təxmin edilə bilməyən açarla açılır, ona görə qonaq da baxa bilir. */
export const getOrder = cache((accessToken: string) =>
  z.uuid().safeParse(accessToken).success
    ? db.order.findUnique({
        where: { accessToken },
        include: { items: { orderBy: { id: "asc" } }, payments: { orderBy: { createdAt: "desc" } } },
      })
    : null,
);

export function getUserOrders(userId: string) {
  return db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { number: true, accessToken: true, status: true, total: true, createdAt: true, items: { select: { productName: true, quantity: true } } },
  });
}
