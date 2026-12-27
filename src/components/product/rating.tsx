import { Star } from "lucide-react";
import { formatRating } from "@/lib/text";

export function Rating({ value, count }: { value: number; count: number }) {
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star aria-hidden className="size-4 fill-primary text-primary" />
      <span className="sr-only">Reytinq 5-dən </span>
      <span className="font-semibold">{formatRating(value)}</span>
      <span className="text-muted-foreground">
        ({count}
        <span className="sr-only"> rəy</span>)
      </span>
    </span>
  );
}
