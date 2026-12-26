"use client";

import { FlaskConical } from "lucide-react";
import { useLocale } from "@/i18n/locale";

export function DemoBanner() {
  const { copy } = useLocale();
  return (
    <aside
      aria-label={copy.demoEnvironment}
      className="sticky top-0 z-45 flex h-8 items-center justify-center gap-2 bg-amber-200 px-2 text-center text-xs font-semibold text-amber-950 dark:bg-amber-300"
    >
      <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
      {copy.demoEnvironment}
    </aside>
  );
}
