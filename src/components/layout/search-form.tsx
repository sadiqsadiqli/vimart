"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatAzn } from "@/lib/money";
import { cn } from "@/lib/utils";

type Suggestion = { slug: string; name: string; price: number; isFrom: boolean; image: string | null };

/**
 * Axtarış sətri və canlı təkliflər (ARIA combobox).
 * Əsasda adi GET formasıdır, ona görə JavaScript yüklənməsə də axtarır.
 */
export function SearchForm({ id, className }: { id: string; className?: string }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const urlQuery = useSearchParams().get("q") ?? "";
  const [text, setText] = useState(urlQuery);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    setText(urlQuery);
    setOpen(false);
  }, [urlQuery]);

  // Yazı dayanandan 200 ms sonra sorğu gedir, köhnə sorğu ləğv olunur
  useEffect(() => {
    const q = text.trim();
    setActive(-1);
    if (!open || q.length < 2) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (response.ok) setItems(((await response.json()) as { products: Suggestion[] }).products);
      } catch {
        // Təkliflər əlavə rahatlıqdır: şəbəkə xətasında adi axtarış işləməyə davam edir
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, open]);

  const expanded = open && items.length > 0;

  const goTo = (item: Suggestion) => {
    setOpen(false);
    router.push(`/mehsul/${item.slug}`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
    if (!expanded) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 mövqeyi yazı sətrinin özüdür
      setActive((i) => ((i + 1 + step + items.length + 1) % (items.length + 1)) - 1);
    }
    const selected = items[active];
    if (event.key === "Enter" && selected) {
      event.preventDefault();
      goTo(selected);
    }
  };

  return (
    <div
      ref={root}
      className={cn("relative", className)}
      onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Form action="/axtaris" role="search" className="flex" onSubmit={() => setOpen(false)}>
        <label htmlFor={id} className="sr-only">Məhsul axtar</label>
        <Input
          id={id}
          name="q"
          type="search"
          required
          maxLength={100}
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Məhsul və ya brend axtar"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={`${id}-siyahi`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="rounded-r-none border-2 border-r-0 border-primary"
        />
        <Button type="submit" size="icon" aria-label="Axtar" className="w-14 rounded-l-none">
          <Search aria-hidden />
        </Button>
      </Form>
      <ul
        id={`${id}-siyahi`}
        role="listbox"
        aria-label="Təkliflər"
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-md border bg-popover py-1 shadow-xl shadow-primary/15"
      >
        {items.map((item, i) => (
          <li
            key={item.slug}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            // mousedown fokusu sətirdən aparmasın, yoxsa siyahı klikdən əvvəl bağlanır
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => goTo(item)}
            className={cn("flex min-h-14 cursor-pointer items-center gap-3 px-3 py-1.5", i === active && "bg-secondary")}
          >
            <ProductImage src={item.image} alt="" sizes="2.5rem" className="w-9 shrink-0" />
            <span className="min-w-0 flex-1 leading-snug">{item.name}</span>
            <span className="shrink-0 font-bold">{formatAzn(item.price)}{item.isFrom && "-dan"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
