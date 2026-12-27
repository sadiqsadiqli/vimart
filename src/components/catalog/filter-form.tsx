"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { buildHref, parseFilters, ratingOptions, type Filters } from "@/features/catalog/filters";
import type { CatalogResult } from "@/features/catalog/queries";
import { formatRating } from "@/lib/text";
import { cn } from "@/lib/utils";

type Props = { path: string; q?: string; filters: Filters; facets: CatalogResult["facets"] };

/** Masaüstündə seçim dərhal tətbiq olunur, qiymət isə Enter və ya düymə ilə. */
export function DesktopFilters(props: Props) {
  return <FilterForm {...props} instant submitLabel="Qiyməti tətbiq et" />;
}

/** Mobildə panel açılır, seçimlər bir dəfəyə tətbiq olunur. */
export function MobileFilters({ activeCount, ...props }: Props & { activeCount: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <SlidersHorizontal aria-hidden />
          Filtrlər{activeCount > 0 && ` (${activeCount})`}
        </Button>
      </SheetTrigger>
      <SheetContent title="Filtrlər" closeLabel="Filtrləri bağla">
        <FilterForm {...props} submitLabel="Nəticələri göstər" onApply={() => setOpen(false)} className="p-4" />
      </SheetContent>
    </Sheet>
  );
}

type FormProps = Props & { instant?: boolean; submitLabel: string; onApply?: () => void; className?: string };

function FilterForm({ path, q, filters, facets, instant, submitLabel, onApply, className }: FormProps) {
  const id = useId();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  // Filtr kənardan dəyişəndə (çip silinəndə, "geri" basılanda) formanı ünvanla eyniləşdir
  useEffect(() => {
    for (const el of form.current?.elements ?? []) {
      if (!(el instanceof HTMLInputElement)) continue;
      if (el.name === "min" || el.name === "max") el.value = filters[el.name]?.toString() ?? "";
      if (el.name === "brend") el.checked = filters.brands.includes(el.value);
      if (el.name === "stok") el.checked = filters.inStock;
      if (el.name === "endirim") el.checked = filters.discount;
      if (el.name === "reytinq") el.checked = el.value === (filters.rating?.toString() ?? "");
    }
  }, [filters]);

  const apply = () => {
    if (!form.current) return;
    const data = new FormData(form.current);
    const next = parseFilters({
      ...Object.fromEntries([...data].map(([key, value]) => [key, String(value)])),
      brend: data.getAll("brend").map(String),
    });
    startTransition(() => router.push(buildHref(path, { ...next, sort: filters.sort }, q), { scroll: !instant }));
    onApply?.();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    apply();
  };

  // Mətn sahəsi hər hərfdə yox, yalnız göndəriləndə tətbiq olunur
  const onChange = (event: FormEvent<HTMLFormElement>) => {
    const target = event.target as HTMLInputElement;
    if (instant && target.type !== "number") apply();
  };

  return (
    <form
      ref={form}
      action={path}
      onSubmit={onSubmit}
      onChange={onChange}
      aria-label="Filtrlər"
      aria-busy={isPending}
      className={cn("flex flex-col gap-7", className)}
    >
      {q && <input type="hidden" name="q" value={q} />}
      {filters.sort && <input type="hidden" name="sirala" value={filters.sort} />}

      <div className="space-y-1">
        <Check type="checkbox" name="stok" value="1" defaultChecked={filters.inStock} label="Yalnız stokda olanlar" />
        <Check type="checkbox" name="endirim" value="1" defaultChecked={filters.discount} label="Yalnız endirimlilər" />
      </div>

      <fieldset>
        <legend className="mb-2 font-bold">Qiymət, ₼</legend>
        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-min`} className="sr-only">Ən az</label>
          <Input id={`${id}-min`} name="min" type="number" min={0} inputMode="numeric" defaultValue={filters.min} placeholder={String(facets.minPrice)} />
          <span aria-hidden>-</span>
          <label htmlFor={`${id}-max`} className="sr-only">Ən çox</label>
          <Input id={`${id}-max`} name="max" type="number" min={0} inputMode="numeric" defaultValue={filters.max} placeholder={String(facets.maxPrice)} />
        </div>
        {instant && <Button type="submit" variant="outline" className="mt-2 w-full">{submitLabel}</Button>}
      </fieldset>

      {facets.brands.length > 1 && (
        <fieldset>
          <legend className="mb-1 font-bold">Brend</legend>
          {facets.brands.map((brand) => (
            <Check key={brand.slug} type="checkbox" name="brend" value={brand.slug} defaultChecked={filters.brands.includes(brand.slug)} label={brand.name} count={brand.count} />
          ))}
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-1 font-bold">Reytinq</legend>
        <Check type="radio" name="reytinq" value="" defaultChecked={!filters.rating} label="Hamısı" />
        {ratingOptions.map((rating) => (
          <Check key={rating} type="radio" name="reytinq" value={String(rating)} defaultChecked={filters.rating === rating} label={`${formatRating(rating)} və yuxarı`} />
        ))}
      </fieldset>

      {!instant && (
        <div className="sticky bottom-0 -mx-4 -mb-4 border-t bg-background p-4">
          <Button type="submit" size="lg" className="w-full">{submitLabel}</Button>
        </div>
      )}
    </form>
  );
}

type CheckProps = { type: "checkbox" | "radio"; name: string; value: string; defaultChecked: boolean; label: string; count?: number };

function Check({ label, count, ...input }: CheckProps) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3">
      <input {...input} className="size-5 shrink-0 accent-primary" />
      {label}
      {count !== undefined && <span className="ml-auto text-sm text-muted-foreground tabular-nums">{count}</span>}
    </label>
  );
}
