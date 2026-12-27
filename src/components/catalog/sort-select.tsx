"use client";

import { useRouter } from "next/navigation";
import { buildHref, sortLabels, type Filters, type Sort } from "@/features/catalog/filters";

type Props = { path: string; q?: string; filters: Filters; current: Sort };

export function SortSelect({ path, q, filters, current }: Props) {
  const router = useRouter();
  const options = (Object.keys(sortLabels) as Sort[]).filter((sort) => sort !== "uygun" || q);
  return (
    <label className="ml-auto flex items-center gap-2">
      <span className="sr-only sm:not-sr-only sm:text-muted-foreground">Sırala</span>
      <select
        value={current}
        onChange={(e) => router.push(buildHref(path, { ...filters, sort: e.target.value as Sort, page: 1 }, q), { scroll: false })}
        className="h-11 rounded-md border border-input bg-background px-3 font-semibold"
      >
        {options.map((sort) => (
          <option key={sort} value={sort}>{sortLabels[sort]}</option>
        ))}
      </select>
    </label>
  );
}
