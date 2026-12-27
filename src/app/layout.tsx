import type { Metadata, Viewport } from "next";
import { productionSite } from "@/lib/deployment";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/i18n/locale";
import { AppProviders } from "@/providers/app-providers";
import "@fontsource-variable/noto-sans-sinhala";
import "@fontsource-variable/noto-sans-tamil";
import "./globals.css";
import { localeCookie, resolveLocale } from "@/i18n/config";
import { DemoBanner } from "@/features/demo/banner";
import { PwaRegistration } from "@/features/offline/register";

export const metadata: Metadata = {
  title: "LoadLens",
  metadataBase: productionSite(),
  description:
    "Log training and recovery, review team readiness, and plan sessions with LoadLens.",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "LoadLens" },
  icons: {
    icon: { url: "/icon.svg", type: "image/svg+xml" },
    apple: "/icons/icon-192.png",
  },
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
  const locale = resolveLocale((await cookies()).get(localeCookie)?.value);
  const demo = process.env.LOADLENS_DEMO === "1";
  return (
    <html lang={locale} suppressHydrationWarning>
      <body data-demo={demo ? "" : undefined}>
        <AppProviders>
          <LocaleProvider key={locale} initialLocale={locale}>
            {demo && <DemoBanner />}
            <PwaRegistration />
            {children}
          </LocaleProvider>
        </AppProviders>
      </body>
    </html>
  );
}
