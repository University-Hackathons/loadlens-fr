"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { NextIntlClientProvider, useMessages } from "next-intl";
import { dictionaries } from "./messages";
import {
  isLocale,
  localeCookie,
  localeCookieOptions,
  localeTags,
  type Locale,
} from "./config";
import type { Messages } from "./en";

export type { Locale } from "./config";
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
  useEffect(() => {
    // An anonymous offline shell may have been prepared in a different language.
    const entry = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(localeCookie + "="));
    const stored = entry?.slice(localeCookie.length + 1);
    if (isLocale(stored) && stored !== initialLocale) {
      document.documentElement.lang = stored;
      const restore = window.setTimeout(() => setLocale(stored), 0);
      return () => window.clearTimeout(restore);
    }
  }, [initialLocale]);

  function changeLocale(next: Locale) {
    document.cookie = `${localeCookie}=${next}; Path=/; Max-Age=${localeCookieOptions.maxAge}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    document.documentElement.lang = next;
    setLocale(next);
  }
  return (
    <LocaleContext.Provider value={{ locale, changeLocale }}>
      <NextIntlClientProvider
        locale={localeTags[locale]}
        messages={{ common: dictionaries[locale] }}
        timeZone="Asia/Colombo"
      >
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  const messages = useMessages();
  if (!context) throw new Error("LocaleProvider is required");
  return { ...context, copy: messages.common as Messages };
}
