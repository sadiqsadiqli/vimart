"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/features/auth/auth";
import { getOrder } from "./queries";
import { cancelUnpaidOrder } from "./service";

export async function cancelOrderAction(accessToken: string) {
  const order = await getOrder(accessToken);
  if (order) await cancelUnpaidOrder(order.id, "Müştəri ləğv etdi", (await getCurrentUser())?.id ?? null);
  revalidatePath(`/sifaris/${accessToken}`);
}
