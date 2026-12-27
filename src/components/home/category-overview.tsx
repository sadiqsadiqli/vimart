import Link from "next/link";
import { CategoryIcon } from "@/components/layout/category-icon";
import type { CategoryNode } from "@/lib/categories";

export function CategoryOverview({ categories }: { categories: CategoryNode[] }) {
  return (
    <section id="kateqoriyalar" className="container-page scroll-mt-28 py-12 lg:py-16">
      <h2 className="text-3xl font-extrabold tracking-tight">Kateqoriyalar</h2>
      <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id} className="flex gap-4 border-t-2 border-primary pt-4">
            <CategoryIcon name={category.icon} className="mt-0.5 size-7 shrink-0 text-primary" />
            <div>
              <h3 className="text-xl font-bold">
                <Link href={`/kateqoriya/${category.slug}`} className="hover:underline">
                  {category.name}
                </Link>
              </h3>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {category.children.map((child) => (
                  <li key={child.id}>
                    <Link href={`/kateqoriya/${child.slug}`} className="inline-block py-1.5 text-muted-foreground hover:text-foreground hover:underline">
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
