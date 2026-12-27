import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => vi.unstubAllEnvs());

it("changes worker bytes across deployments so the browser installs the new revision", async () => {
  vi.stubEnv("VERCEL_DEPLOYMENT_ID", "deploy-first");
  const first = GET();
  expect(first.headers.get("Cache-Control")).toBe("no-store");
  expect(first.headers.get("Service-Worker-Allowed")).toBe("/");
  const firstScript = await first.text();

  vi.stubEnv("VERCEL_DEPLOYMENT_ID", "deploy-second");
  const secondScript = await GET().text();
  expect(firstScript).toContain('const RELEASE = "deploy-first"');
  expect(secondScript).toContain('const RELEASE = "deploy-second"');
  expect(secondScript).not.toBe(firstScript);
});
