import { Check } from "lucide-react";
import type { OrderStatus } from "@/generated/prisma/enums";
import { orderStatusNames } from "@/features/orders/queries";
import { cn } from "@/lib/utils";

const steps: OrderStatus[] = ["PENDING", "PREPARING", "WITH_COURIER", "DELIVERED"];

export function OrderSteps({ status }: { status: OrderStatus }) {
  const current = steps.indexOf(status);
  if (current === -1) return null;
  return (
    <ol aria-label="Sifarişin vəziyyəti" className="grid grid-cols-4">
      {steps.map((step, i) => (
        <li key={step} aria-current={i === current ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center text-sm">
          {i > 0 && <span aria-hidden className={cn("absolute top-3.5 right-1/2 h-1 w-full", i <= current ? "bg-primary" : "bg-border")} />}
          <span aria-hidden className={cn("relative z-10 flex size-8 items-center justify-center rounded-full border-4 bg-background", i <= current ? "border-primary" : "border-border", i < current && "bg-primary text-primary-foreground")}>
            {i < current && <Check className="size-4" strokeWidth={3} />}
          </span>
          <span className={cn(i === current ? "font-bold" : "text-muted-foreground")}>{orderStatusNames[step]}</span>
        </li>
      ))}
    </ol>
  );
}
