import { formatAzn } from "@/lib/money";
import { cn } from "@/lib/utils";

type Props = { price: number; oldPrice: number | null; isFrom?: boolean; className?: string };

/** Rəf etiketi: endirimdə sarı, adi qiymətdə fonsuz. */
export function PriceTag({ price, oldPrice, isFrom, className }: Props) {
  return (
    <p className={cn("flex w-fit flex-wrap items-baseline gap-x-2", oldPrice && "rounded-sm bg-accent px-2 py-0.5 text-accent-foreground", className)}>
      <span className="text-xl font-extrabold tracking-tight">
        {formatAzn(price)}
        {isFrom && <span className="text-sm font-semibold tracking-normal">-dan</span>}
      </span>
      {oldPrice && (
        <s className="text-sm">
          <span className="sr-only">Əvvəlki qiymət: </span>
          {formatAzn(oldPrice)}
        </s>
      )}
    </p>
  );
}
