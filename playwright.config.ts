import { defineConfig, devices } from "@playwright/test";

const deployed = process.env.PRODUCTION_SMOKE_URL;
const baseURL = deployed ?? "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  ...(deployed ? { testMatch: "**/production-smoke.spec.ts" } : {}),
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: deployed
    ? undefined
    : {
        command: process.env.CI
          ? "pnpm start --hostname 127.0.0.1 --port 3100"
          : "pnpm dev --hostname 127.0.0.1 --port 3100",
        url: baseURL,
        timeout: 120_000,
      },
});
