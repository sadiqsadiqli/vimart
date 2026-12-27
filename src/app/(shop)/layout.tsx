import { connection } from "next/server";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCategoryTree } from "@/lib/categories";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  await connection(); // məlumat build zamanı deyil, sorğu gələndə oxunur
  const categories = await getCategoryTree();

  return (
    <>
      <a href="#mezmun" className="sr-only z-50 rounded-md bg-accent px-4 py-3 font-semibold text-accent-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Məzmuna keç
      </a>
      <SiteHeader categories={categories} />
      <div className="flex-1">{children}</div>
      <SiteFooter categories={categories} />
    </>
  );
}
