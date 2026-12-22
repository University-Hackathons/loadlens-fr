import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/i18n/locale";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";
import { PwaRegistration } from "@/features/offline/register";

export const metadata: Metadata = {
  title: "LoadLens",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "LoadLens" },
  icons: { apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#1447e6",
};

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
            <PwaRegistration />
            {children}
          </LocaleProvider>
        </AppProviders>
      </body>
    </html>
  );
}
