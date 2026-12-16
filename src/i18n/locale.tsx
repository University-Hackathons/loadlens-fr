"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { en } from "./en";
import { si } from "./si";
import { ta } from "./ta";

const dictionaries = { en, si, ta };
export type Locale = keyof typeof dictionaries;
export const languages = [
  { value: "en", label: "English" },
  { value: "si", label: "සිංහල" },
  { value: "ta", label: "தமிழ்" },
] as const;

const LocaleContext = createContext<{
  locale: Locale;
  changeLocale: (locale: Locale) => void;
} | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initialLocale);
  function changeLocale(next: Locale) {
    document.cookie = `loadlens-locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    setLocale(next);
  }
  return (
    <LocaleContext.Provider value={{ locale, changeLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("LocaleProvider is required");
  return { ...context, copy: dictionaries[context.locale] };
}
