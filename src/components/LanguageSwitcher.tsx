"use client";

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
  return (
    <Select
      value={locale}
      items={languages}
      onValueChange={(value) => {
        if (value) changeLocale(value);
      }}
    >
      <SelectTrigger aria-label={copy.language} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="min-w-0">
        {languages.map(({ value, label }) => (
          <SelectItem value={value} key={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
