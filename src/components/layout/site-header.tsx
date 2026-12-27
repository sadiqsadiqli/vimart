import { UserRound } from "lucide-react";
import Link from "next/link";
import { CartLink } from "@/components/cart/cart-link";
import { Button } from "@/components/ui/button";
import type { CategoryNode } from "@/lib/categories";
import { DesktopCategoryMenu, MobileCategoryMenu } from "./category-menu";
import { Logo } from "./logo";
import { SearchForm } from "./search-form";

export function SiteHeader({ categories, cartCount, isLoggedIn }: { categories: CategoryNode[]; cartCount: number; isLoggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container-page flex h-14 items-center gap-1 lg:h-18 lg:gap-5">
        <MobileCategoryMenu categories={categories} />
        <Logo className="text-primary" />
        <DesktopCategoryMenu categories={categories} />
        <SearchForm id="axtaris-masaustu" className="hidden flex-1 lg:block" />
        <nav aria-label="Hesab və səbət" className="ml-auto flex lg:gap-1">
          <HeaderLink href={isLoggedIn ? "/hesab" : "/giris"} label={isLoggedIn ? "Hesabım" : "Daxil ol"} icon={<UserRound aria-hidden />} />
          <CartLink serverCount={cartCount} />
        </nav>
      </div>
      <div className="container-page pb-3 lg:hidden">
        <SearchForm id="axtaris-mobil" />
      </div>
    </header>
  );
}

/** Mobildə yalnız ikon görünür, adı ekran oxuyucusu üçün qalır. */
function HeaderLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Button asChild variant="ghost" className="w-11 px-0 lg:w-auto lg:px-3">
      <Link href={href}>
        {icon}
        <span className="sr-only lg:not-sr-only">{label}</span>
      </Link>
    </Button>
  );
}
