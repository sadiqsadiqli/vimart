"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

type Props = ComponentProps<"input"> & { label: string; hint?: string; error?: string; className?: string };

/** Adı, izahı və xətası düzgün bağlanmış mətn sahəsi. */
export function Field({ label, hint, error, className, ...input }: Props) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
        {!input.required && <span className="font-normal text-muted-foreground"> (istəyə görə)</span>}
      </label>
      <Input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={cn(error && "border-destructive")} {...input} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  return message ? <p id={id} className="mt-1 text-sm font-semibold text-destructive">{message}</p> : null;
}
