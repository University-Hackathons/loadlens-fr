import { expect, test } from "@playwright/test";

test("the notification inbox requires an authenticated session", async ({
  request,
}) => {
  const response = await request.get("/notifications", { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(response.status());
  const location = new URL(response.headers().location, response.url());
  expect(location.pathname).toBe("/login");
});

test("the push worker is served without account data", async ({ request }) => {
  const response = await request.get("/sw.js");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("javascript");
  expect(response.headers()["cache-control"]).toContain("no-store");
  const script = await response.text();
  expect(script).toContain("/notifications");
  expect(script).not.toMatch(/private_key|access_token|pain_report|red_flag/i);
});

test("the public landing page never requests browser push permission", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, "requestPermission", {
      configurable: true,
      value: () => {
        document.documentElement.dataset.pushPrompted = "true";
        return Promise.resolve("denied");
      },
    });
  });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-push-prompted",
    "true",
  );
});
