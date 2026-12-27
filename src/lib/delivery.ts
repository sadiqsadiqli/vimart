import "server-only";
import type { DeliveryZone } from "@/generated/prisma/enums";
import { db } from "./db";

export const zoneNames: Record<DeliveryZone, string> = {
  BAKU: "Bakı",
  NAKHCHIVAN: "Naxçıvan",
  REGIONS: "Digər regionlar",
};

export function getStandardRates() {
  return db.deliveryRate.findMany({
    where: { method: "STANDARD", isActive: true },
    orderBy: { zone: "asc" },
    select: { zone: true, price: true, freeFrom: true },
  });
}
