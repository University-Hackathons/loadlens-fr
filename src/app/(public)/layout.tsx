import type { Metadata } from "next";
import type { ReactNode } from "react";
import { productionSite } from "@/lib/deployment";

const site = productionSite();
const indexable = !!site && process.env.VERCEL_ENV === "production";
const description =
  "Log training and recovery, review team readiness, and plan sessions with LoadLens.";

export const metadata: Metadata = {
  robots: { index: indexable, follow: indexable },
  alternates: site ? { canonical: site.href } : undefined,
  openGraph: site
    ? {
        type: "website",
        title: "LoadLens",
        description,
        siteName: "LoadLens",
        url: site.href,
        images: [
          {
            url: "/social-card.png",
            width: 1200,
            height: 630,
            alt: "LoadLens · Training load and recovery",
          },
        ],
      }
    : undefined,
  twitter: site ? { card: "summary_large_image" } : undefined,
};

export default function PublicLayout({ children }: { children: ReactNode }) {
  return children;
}
