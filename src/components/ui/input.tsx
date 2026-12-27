import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Şrift 16px-dən kiçik olmamalıdır, yoxsa iPhone fokusda səhifəni böyüdür. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
