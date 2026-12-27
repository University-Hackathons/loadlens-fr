import type { MetadataRoute } from "next";
import { productionSite } from "@/lib/deployment";

export default function robots(): MetadataRoute.Robots {
  const site = productionSite();
  return site && process.env.VERCEL_ENV === "production"
    ? {
        rules: { userAgent: "*", allow: "/" },
        sitemap: new URL("/sitemap.xml", site).href,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
