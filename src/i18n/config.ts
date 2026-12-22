export const locales = ["en", "si", "ta"] as const;
export type Locale = (typeof locales)[number];
export const localeCookie = "loadlens-locale";
export const localeCookieOptions = {
  path: "/",
  sameSite: "lax",
  maxAge: 31_536_000,
} as const;
export const localeTags = { en: "en-LK", si: "si-LK", ta: "ta-LK" } as const;

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

export function resolveLocale(value: unknown): Locale {
  return isLocale(value) ? value : "en";
}
