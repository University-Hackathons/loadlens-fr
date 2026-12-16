import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/i18n/locale";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = { title: "LoadLens" };
export const viewport: Viewport = { viewportFit: "cover" };

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const preference = (await cookies()).get("loadlens-locale")?.value;
  const locale = preference === "si" || preference === "ta" ? preference : "en";
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <AppProviders>
          <LocaleProvider key={locale} initialLocale={locale}>
            {children}
          </LocaleProvider>
        </AppProviders>
      </body>
    </html>
  );
}
