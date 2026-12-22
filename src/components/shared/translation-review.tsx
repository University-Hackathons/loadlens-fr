"use client";

import { useLocale } from "@/i18n/locale";

export function TranslationReview() {
  const { locale, copy } = useLocale();
  if (locale === "en") return null;
  return (
    <p className="rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
      {copy.safetyTranslationReview}
    </p>
  );
}
