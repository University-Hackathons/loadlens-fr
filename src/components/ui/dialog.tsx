"use client";

import { Dialog as Primitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { useLocale } from "@/i18n/locale";

export function Dialog({
  title,
  children,
  onClose,
  busy = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}) {
  const { copy } = useLocale();
  return (
    <Primitive.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <Primitive.Portal>
        <Primitive.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
        <Primitive.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-5 overflow-y-auto rounded-xl border bg-card p-5 text-sm text-card-foreground shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <Primitive.Title className="font-heading text-lg font-semibold">
              {title}
            </Primitive.Title>
            <Primitive.Close
              disabled={busy}
              render={
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={copy.close}
                />
              }
            >
              <X />
            </Primitive.Close>
          </div>
          {children}
        </Primitive.Popup>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
