import "server-only";
import { db } from "@/lib/db";

/** Seçim siyahısı üçün son səviyyə regionlar (Bakının özü yox, rayonları) */
export async function getRegionGroups() {
  const regions = await db.region.findMany({
    where: { isActive: true, children: { none: {} } },
    select: { id: true, name: true, zone: true },
  });
  const sorted = regions.sort((a, b) => a.name.localeCompare(b.name, "az"));
  return [
    { label: "Bakı", regions: sorted.filter((r) => r.zone === "BAKU") },
    { label: "Naxçıvan MR", regions: sorted.filter((r) => r.zone === "NAKHCHIVAN") },
    { label: "Digər şəhər və rayonlar", regions: sorted.filter((r) => r.zone === "REGIONS") },
  ];
}

export type RegionGroup = Awaited<ReturnType<typeof getRegionGroups>>[number];

export function getRates() {
  return db.deliveryRate.findMany({
    where: { isActive: true },
    orderBy: { method: "asc" },
    select: { zone: true, method: true, price: true, freeFrom: true, minHours: true, maxHours: true },
  });
}

export function getAddresses(userId: string) {
  return db.address.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, fullName: true, phone: true, regionId: true, settlement: true, street: true, building: true, apartment: true, landmark: true, region: { select: { name: true, parent: { select: { name: true } } } } },
  });
}

export type SavedAddress = Awaited<ReturnType<typeof getAddresses>>[number];
