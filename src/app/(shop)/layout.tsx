import { connection } from "next/server";
import type { ReactNode } from "react";
import { AddedNotice } from "@/components/cart/added-notice";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentUser } from "@/features/auth/auth";
import { getCartCount } from "@/features/cart/cart";
import { getCategoryTree } from "@/lib/categories";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  await connection(); // məlumat build zamanı deyil, sorğu gələndə oxunur
  const [categories, cartCount, user] = await Promise.all([getCategoryTree(), getCartCount(), getCurrentUser()]);

  return (
    <>
      <a href="#mezmun" className="sr-only z-50 rounded-md bg-accent px-4 py-3 font-semibold text-accent-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Məzmuna keç
      </a>
      <SiteHeader categories={categories} cartCount={cartCount} isLoggedIn={user !== null} />
      <div className="flex-1">{children}</div>
      <SiteFooter categories={categories} />
      <AddedNotice />
    </>
  );
}
