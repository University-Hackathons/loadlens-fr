import type { MetadataRoute } from "next";
import { productionSite } from "@/lib/deployment";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = productionSite();
  return site && process.env.VERCEL_ENV === "production"
    ? [{ url: site.href }]
    : [];
}
