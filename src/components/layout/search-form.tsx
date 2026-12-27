import { Search } from "lucide-react";
import Form from "next/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Adi GET formasıdır, JavaScript yüklənməsə də işləyir. */
export function SearchForm({ id, className }: { id: string; className?: string }) {
  return (
    <Form action="/axtaris" role="search" className={cn("flex", className)}>
      <label htmlFor={id} className="sr-only">
        Məhsul axtar
      </label>
      <Input
        id={id}
        name="q"
        type="search"
        required
        maxLength={100}
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Məhsul və ya brend axtar"
        className="rounded-r-none border-2 border-r-0 border-primary"
      />
      <Button type="submit" size="icon" aria-label="Axtar" className="w-14 rounded-l-none">
        <Search aria-hidden />
      </Button>
    </Form>
  );
}
