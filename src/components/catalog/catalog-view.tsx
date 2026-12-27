import { X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/layout/breadcrumbs";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { buildHref, countActiveFilters, type Filters } from "@/features/catalog/filters";
import type { CatalogResult } from "@/features/catalog/queries";
import { formatRating } from "@/lib/text";
import { DesktopFilters, MobileFilters } from "./filter-form";
import { SortSelect } from "./sort-select";

type Props = {
  title: string;
  crumbs: Crumb[];
  path: string;
  q?: string;
  filters: Filters;
  result: CatalogResult;
  /** Başlığın altı: alt kateqoriyalar */
  children?: ReactNode;
};

/** Kateqoriya, kataloq və axtarış səhifələrinin ortaq görünüşü. */
export function CatalogView({ title, crumbs, path, q, filters, result, children }: Props) {
  const { products, total, facets, sort } = result;
  const shared = { path, q, filters, facets };

  return (
    <main id="mezmun" className="container-page pt-4 pb-14">
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight break-words lg:text-4xl">{title}</h1>
      {children}

      <div className="mt-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <DesktopFilters {...shared} />
        </aside>
        <section aria-label="Məhsullar">
          <div className="flex flex-wrap items-center gap-3">
            <MobileFilters {...shared} activeCount={countActiveFilters(filters)} />
            <p role="status" className="hidden text-muted-foreground sm:block">{total} məhsul</p>
            <SortSelect path={path} q={q} filters={filters} current={sort} />
          </div>
          <ActiveFilters {...shared} />
          {products.length > 0 ? (
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
              {products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 rounded-lg bg-secondary p-8">
              <h2 className="text-xl font-bold">Bu filtrlərə uyğun məhsul yoxdur</h2>
              <p className="mt-1 text-muted-foreground">Bir neçə filtri silin və ya qiymət aralığını genişləndirin.</p>
              <Button asChild className="mt-4">
                <Link href={buildHref(path, {}, q)}>Filtrləri sil</Link>
              </Button>
            </div>
          )}
          <Pagination {...shared} page={result.page} pageCount={result.pageCount} />
        </section>
      </div>
    </main>
  );
}

type SharedProps = { path: string; q?: string; filters: Filters; facets: CatalogResult["facets"] };

function ActiveFilters({ path, q, filters, facets }: SharedProps) {
  const base = { ...filters, page: 1 };
  const chips: { label: string; next: Filters }[] = filters.brands.map((slug) => ({
    label: facets.brands.find((b) => b.slug === slug)?.name ?? slug,
    next: { ...base, brands: filters.brands.filter((b) => b !== slug) },
  }));
  if (filters.min !== undefined || filters.max !== undefined) {
    const from = filters.min !== undefined ? `${filters.min} ₼-dan` : "";
    const to = filters.max !== undefined ? `${filters.max} ₼-a qədər` : "";
    chips.push({ label: `${from} ${to}`.trim(), next: { ...base, min: undefined, max: undefined } });
  }
  if (filters.inStock) chips.push({ label: "Stokda olanlar", next: { ...base, inStock: false } });
  if (filters.discount) chips.push({ label: "Endirimlilər", next: { ...base, discount: false } });
  if (filters.rating) chips.push({ label: `Reytinq ${formatRating(filters.rating)}+`, next: { ...base, rating: undefined } });
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Seçilmiş filtrlər" className="mt-4 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link href={buildHref(path, chip.next, q)} scroll={false} className="flex min-h-10 items-center gap-1.5 rounded-full bg-secondary pr-3 pl-4 text-sm font-semibold hover:bg-border">
            <span className="sr-only">Filtri sil: </span>
            {chip.label}
            <X aria-hidden className="size-4" />
          </Link>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <Link href={buildHref(path, { sort: filters.sort }, q)} scroll={false} className="flex min-h-10 items-center px-2 text-sm font-semibold underline underline-offset-4">
            Hamısını sil
          </Link>
        </li>
      )}
    </ul>
  );
}

function Pagination({ path, q, filters, page, pageCount }: SharedProps & { page: number; pageCount: number }) {
  if (pageCount === 1) return null;
  const href = (target: number) => buildHref(path, { ...filters, page: target }, q);
  return (
    <nav aria-label="Səhifələr" className="mt-12 flex items-center justify-center gap-4">
      {page > 1 && (
        <Button asChild variant="outline">
          <Link href={href(page - 1)} rel="prev">Əvvəlki</Link>
        </Button>
      )}
      <span className="text-muted-foreground">Səhifə {page} / {pageCount}</span>
      {page < pageCount && (
        <Button asChild variant="outline">
          <Link href={href(page + 1)} rel="next">Növbəti</Link>
        </Button>
      )}
    </nav>
  );
}
