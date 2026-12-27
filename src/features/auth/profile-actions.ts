"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "./auth";

async function requireUser() {
  return (await getCurrentUser()) ?? redirect("/giris?next=/hesab");
}

const id = z.string().min(1).max(50);

export async function updateNameAction(form: FormData) {
  const user = await requireUser();
  const name = z.string().trim().max(100).parse(form.get("name"));
  await db.user.update({ where: { id: user.id }, data: { name: name || null } });
  revalidatePath("/hesab");
}

// Hər iki əməliyyatda ünvanın həmin istifadəçiyə aid olması şərtdir
export async function setDefaultAddressAction(addressId: string) {
  const user = await requireUser();
  const address = await db.address.findFirst({ where: { id: id.parse(addressId), userId: user.id }, select: { id: true } });
  if (address) await db.user.update({ where: { id: user.id }, data: { defaultAddressId: address.id } });
  revalidatePath("/hesab");
}

export async function deleteAddressAction(addressId: string) {
  const user = await requireUser();
  await db.address.deleteMany({ where: { id: id.parse(addressId), userId: user.id } });
  revalidatePath("/hesab");
}
