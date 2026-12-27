"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { Button } from "./button";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

/** Soldan açılan panel (mobil menyu). Fokus və Esc düyməsini Radix idarə edir. */
export function SheetContent({ title, closeLabel, children }: { title: string; closeLabel: string; children: ReactNode }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-primary-deep/60" />
      <Dialog.Content
        aria-describedby={undefined}
        className="sheet-in fixed inset-y-0 left-0 z-50 flex w-[min(22rem,88vw)] flex-col bg-background"
      >
        <div className="flex items-center justify-between border-b py-2 pr-2 pl-4">
          <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" aria-label={closeLabel}>
              <X aria-hidden />
            </Button>
          </Dialog.Close>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
