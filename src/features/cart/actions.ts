"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addItem, setItemQuantity } from "./cart";
import { MAX_PER_ITEM } from "./rules";

const id = z.string().min(1).max(50);

export async function addToCartAction(variantId: string, quantity: number): Promise<{ inCart: number }> {
  const inCart = await addItem(id.parse(variantId), z.number().int().min(1).max(MAX_PER_ITEM).parse(quantity));
  revalidatePath("/", "layout");
  return { inCart };
}

/** quantity = 0 sətri silir */
export async function setQuantityAction(variantId: string, quantity: number): Promise<void> {
  await setItemQuantity(id.parse(variantId), z.number().int().min(0).max(MAX_PER_ITEM).parse(quantity));
  revalidatePath("/", "layout");
}
