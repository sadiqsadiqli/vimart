"use client";

import { LayoutGrid, Menu, X } from "lucide-react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import type { CategoryNode } from "@/lib/categories";
import { CategoryIcon } from "./category-icon";

/** Mobil: soldan açılan panel. */
export function MobileCategoryMenu({ categories }: { categories: CategoryNode[] }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Kateqoriyaları aç" className="-ml-2 lg:hidden">
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent title="Kateqoriyalar" closeLabel="Menyunu bağla">
        <nav aria-label="Kateqoriyalar" className="py-2">
          {categories.map((category) => (
            <details key={category.id} className="group border-b last:border-0">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 font-semibold [&::-webkit-details-marker]:hidden">
                <CategoryIcon name={category.icon} className="size-5 text-primary" />
                {category.name}
                <span aria-hidden className="ml-auto text-xl font-normal text-muted-foreground group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="pb-3 pl-12">
                {[{ ...category, name: "Hamısına bax" }, ...category.children].map((item) => (
                  <li key={item.id}>
                    <SheetClose asChild>
                      <Link href={`/kateqoriya/${item.slug}`} className="flex min-h-11 items-center pr-4">
                        {item.name}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

/** Masaüstü: bütün kateqoriyaları bir baxışda göstərən panel. */
export function DesktopCategoryMenu({ categories }: { categories: CategoryNode[] }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button className="group hidden lg:inline-flex">
          <LayoutGrid aria-hidden className="group-data-[state=open]:hidden" />
          <X aria-hidden className="hidden group-data-[state=open]:block" />
          Kateqoriyalar
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={14}
          collisionPadding={24}
          aria-label="Kateqoriyalar"
          className="z-50 grid w-[52rem] grid-cols-3 gap-x-8 gap-y-6 rounded-lg border bg-popover p-6 shadow-xl shadow-primary/15"
        >
          {categories.map((category) => (
            <div key={category.id}>
              <Popover.Close asChild>
                <Link href={`/kateqoriya/${category.slug}`} className="flex items-center gap-2 font-bold hover:underline">
                  <CategoryIcon name={category.icon} className="size-5 text-primary" />
                  {category.name}
                </Link>
              </Popover.Close>
              <ul className="mt-2 pl-7">
                {category.children.map((child) => (
                  <li key={child.id}>
                    <Popover.Close asChild>
                      <Link href={`/kateqoriya/${child.slug}`} className="block py-1 text-muted-foreground hover:text-foreground hover:underline">
                        {child.name}
                      </Link>
                    </Popover.Close>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
