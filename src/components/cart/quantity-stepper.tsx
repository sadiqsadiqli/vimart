"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { value: number; max: number; label: string; disabled?: boolean; onChange: (value: number) => void };

export function QuantityStepper({ value, max, label, disabled, onChange }: Props) {
  return (
    <div role="group" aria-label={`${label}: say`} className="flex w-fit items-center rounded-md border border-input">
      <Button type="button" variant="ghost" size="icon" aria-label="Azalt" disabled={disabled || value <= 1} onClick={() => onChange(Math.min(value - 1, Math.max(max, 1)))}>
        <Minus aria-hidden />
      </Button>
      <span aria-live="polite" className="w-9 text-center font-bold tabular-nums">{value}</span>
      <Button type="button" variant="ghost" size="icon" aria-label="Artır" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus aria-hidden />
      </Button>
    </div>
  );
}
