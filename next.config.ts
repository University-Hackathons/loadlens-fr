import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { validatesProduction } from "./src/lib/deployment";

if (process.env.VERCEL_ENV === "production") {
  const invalid = validatesProduction(process.env);
  if (invalid.length)
    throw new Error("Invalid production environment: " + invalid.join(", "));
}

const protectedDeployment = process.env.VERCEL_ENV === "production";
const noIndex = !!process.env.VERCEL_ENV && !protectedDeployment;

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(protectedDeployment
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
          ...(noIndex
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        source: "/auth/callback",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
    ];
  },
  // Keep the repository-owned AGENTS.md unchanged during dev and build.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin()(nextConfig);
