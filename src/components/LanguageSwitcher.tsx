"use client";

import { useState } from "react";
import { updateLanguagePreference } from "@/features/auth/actions";
import { languages, useLocale } from "@/i18n/locale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSwitcher({
  className = "w-24 sm:w-28",
}: {
  className?: string;
}) {
  const { copy, locale, changeLocale } = useLocale();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative">
      <Select
        value={locale}
        items={languages}
        disabled={saving}
        onValueChange={async (value) => {
          if (!value || value === locale || saving) return;
          setFailed(false);
          if (!navigator.onLine) {
            changeLocale(value);
            return;
          }
          setSaving(true);
          try {
            if (await updateLanguagePreference(value)) changeLocale(value);
            else setFailed(true);
          } catch {
            setFailed(true);
          } finally {
            setSaving(false);
          }
        }}
      >
        <SelectTrigger aria-label={copy.language} className={className}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="min-w-0">
          {languages.map(({ value, label }) => (
            <SelectItem value={value} key={value} lang={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {failed && (
        <p
          role="alert"
          className="absolute right-0 z-50 mt-1 w-48 rounded border bg-popover p-2 text-sm text-popover-foreground"
        >
          {copy.languageError}
        </p>
      )}
    </div>
  );
}
