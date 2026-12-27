import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("production headers, metadata, icon and manifest", async ({
  request,
  page,
  baseURL,
}) => {
  const home = await page.goto("/");
  expect(home?.ok()).toBe(true);
  const headers = home!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  const productionOrigin =
    process.env.PRODUCTION_SMOKE_URL ?? process.env.SMOKE_CANONICAL_URL;
  if (productionOrigin) {
    if (process.env.PRODUCTION_SMOKE_URL)
      expect(new URL(page.url()).protocol).toBe("https:");
    expect(headers["strict-transport-security"]).toMatch(/max-age=\d+/);
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(new URL(canonical!).href).toBe(new URL("/", productionOrigin).href);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "LoadLens",
    );
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain(
      new URL("/sitemap.xml", productionOrigin).href,
    );
    const sitemap = await request.get("/sitemap.xml");
    expect(await sitemap.text()).toContain(new URL("/", productionOrigin).href);
  }
  await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute(
    "href",
    /^\/icon\.svg/,
  );
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({
    id: "/",
    scope: "/",
    start_url: "/dashboard",
    display: "standalone",
  });
  for (const asset of manifest.icons) {
    const image = await request.get(new URL(asset.src, baseURL).href);
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toContain("image/png");
  }
  const share = await request.get("/social-card.png");
  expect(share.ok()).toBe(true);
  expect(share.headers()["content-type"]).toContain("image/png");
});

test("authentication entry points and invalid callbacks stay on the configured origin", async ({
  request,
}) => {
  const dashboard = await request.get("/dashboard", { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(dashboard.status());
  expect(new URL(dashboard.headers().location, dashboard.url()).pathname).toBe(
    "/login",
  );
  const callback = await request.get(
    "/auth/callback?next=https://example.invalid",
    { maxRedirects: 0 },
  );
  expect(callback.status()).toBe(303);
  const target = new URL(callback.headers().location, callback.url());
  expect(target.pathname).toBe("/auth-error");
  expect(target.search).toBe("");
  if (process.env.PRODUCTION_SMOKE_URL)
    expect(target.origin).toBe(
      new URL(process.env.PRODUCTION_SMOKE_URL).origin,
    );
  expect(callback.headers()["cache-control"]).toContain("no-store");
  expect(callback.headers()["referrer-policy"]).toBe("no-referrer");
  expect((await request.get("/reset-password")).ok()).toBe(true);
});

test("the shared root worker activates and leaves notification permission untouched", async ({
  page,
  context,
  request,
  baseURL,
}) => {
  test.setTimeout(45_000);
  const worker = await request.get("/sw.js");
  expect(worker.headers()["service-worker-allowed"]).toBe("/");
  expect(worker.headers()["cache-control"]).toContain("no-store");
  if (process.env.PRODUCTION_SMOKE_PUSH === "1")
    expect(await worker.text()).toContain("firebase.messaging()");
  await page.addInitScript(() => {
    if ("Notification" in window)
      Notification.requestPermission = async () => {
        document.documentElement.dataset.pushRequested = "true";
        return "denied";
      };
  });
  await page.goto("/");
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const registration =
            await navigator.serviceWorker.getRegistration("/");
          return registration?.active && navigator.serviceWorker.controller
            ? [
                registration.scope,
                registration.updateViaCache,
                new URL(registration.active.scriptURL).pathname,
              ]
            : null;
        }),
      { timeout: 25_000 },
    )
    .toEqual([new URL("/", baseURL).href, "none", "/sw.js"]);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-push-requested",
    "true",
  );
  const devTools = await context.newCDPSession(page);
  const result = await devTools.send("Page.getInstallabilityErrors");
  expect(
    result.installabilityErrors.filter(
      ({ errorId }) => errorId !== "in-incognito",
    ),
  ).toEqual([]);
  await devTools.detach();
});

test("FastAPI readiness, browser fetch and production CORS policy", async ({
  request,
  page,
  baseURL,
}) => {
  const api = process.env.PRODUCTION_SMOKE_API_URL;
  test.skip(!api, "Requires a deployed or test FastAPI base URL");
  const root = api!.replace(/\/$/, "");
  const origin = new URL(baseURL!).origin;
  expect(await (await request.get(root + "/ready")).json()).toEqual({
    status: "ready",
  });
  const protectedRoute = await request.get(root + "/auth/me");
  expect(protectedRoute.status()).toBe(401);
  const corsHeaders = {
    Origin: origin,
    "Access-Control-Request-Method": "GET",
    "Access-Control-Request-Headers": "authorization,content-type",
  };
  const allowed = await request.fetch(root + "/auth/me", {
    method: "OPTIONS",
    headers: corsHeaders,
  });
  expect(allowed.ok()).toBe(true);
  expect(allowed.headers()["access-control-allow-origin"]).toBe(origin);
  const denied = await request.fetch(root + "/auth/me", {
    method: "OPTIONS",
    headers: { ...corsHeaders, Origin: "https://unrelated.example" },
  });
  expect(denied.headers()["access-control-allow-origin"]).toBeUndefined();
  await page.goto("/");
  const health = await page.evaluate(
    async (url) => (await fetch(url)).json(),
    root + "/health",
  );
  expect(health).toEqual({ status: "ok" });
});
