import { expect, test, type BrowserContext, type Page } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_OFFLINE_E2E !== "1",
  "Requires isolated authenticated test athletes",
);

async function authenticate(
  context: BrowserContext,
  baseURL: string,
  fixture: string,
) {
  const project = new URL(process.env.SUPABASE_URL!).hostname.split(".")[0];
  await context.clearCookies();
  await context.addCookies([
    {
      name: "sb-" + project + "-auth-token",
      value: fixture,
      url: baseURL,
      httpOnly: true,
    },
  ]);
}
async function prepare(page: Page) {
  await page.goto("/athlete/training");
  await expect(
    page.getByRole("link", { name: /Offline logging · 0 Pending/ }),
  ).toBeVisible();
  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const worker = await navigator.serviceWorker.getRegistration("/");
          return (
            !!worker?.active &&
            !!navigator.serviceWorker.controller &&
            !!(await (await caches.open("loadlens-shell-v1")).match("/offline"))
          );
        }),
      { timeout: 30000 },
    )
    .toBe(true);
}
async function logTraining(page: Page) {
  await page.getByRole("button", { name: "30", exact: true }).click();
  await page.getByRole("radio", { name: /^4 ·/ }).check({ force: true });
  await page.getByRole("button", { name: "Save session" }).click();
  await expect(page.getByText(/Saved on this device/).first()).toBeVisible();
}
async function logWellness(page: Page) {
  for (const radio of await page
    .getByRole("radio", { name: "4", exact: true })
    .all())
    await radio.check({ force: true });
  await page.getByRole("button", { name: /Save check-in/ }).click();
  await expect(page.getByText(/Saved on this device/).last()).toBeVisible();
}
async function rowCount(page: Page, status: string) {
  return page.getByText(status, { exact: true }).count();
}

test("installs shell, captures records offline, refreshes, retries duplicates and resolves wellness conflict", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(120000);
  await authenticate(
    context,
    baseURL!,
    process.env[isMobile ? "OFFLINE_MOBILE" : "OFFLINE_DESKTOP"]!,
  );
  await prepare(page);
  const protocol = await context.newCDPSession(page);
  const installability = await protocol.send("Page.getInstallabilityErrors");
  // Playwright isolates accounts in incognito contexts, where Chromium
  // deliberately disables installation even for a valid manifest.
  expect(
    installability.installabilityErrors.filter(
      (error) => error.errorId !== "in-incognito",
    ),
  ).toEqual([]);
  await protocol.detach();
  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect((await manifest.json()).display).toBe("standalone");
  expect(
    (await manifest.json()).icons.map((icon: { sizes: string }) => icon.sizes),
  ).toContain("512x512");
  expect(
    await page.evaluate(async () =>
      (await caches.keys()).every((name) => name.startsWith("loadlens-")),
    ),
  ).toBe(true);
  expect(
    await page.evaluate(async () => {
      const cache = await caches.open("loadlens-shell-v1");
      return (await cache.keys()).map(
        (request) => new URL(request.url).pathname,
      );
    }),
  ).toEqual(["/offline"]);
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveURL(/\/offline$/);
  await expect(
    page.getByRole("heading", { name: "Training session" }),
  ).toBeVisible();
  await logTraining(page);
  await logWellness(page);
  await expect(
    page.getByRole("link", { name: /Offline logging · 2 Pending/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: /Offline logging · 2 Pending/ }),
  ).toBeVisible();
  let dropped = false;
  await page.route("**/api/offline/sync", async (route) => {
    if (dropped || route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    dropped = true;
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    await route.abort("failed");
  });
  await context.setOffline(false);
  await expect(page.getByText("Failed", { exact: true })).toBeVisible({
    timeout: 30000,
  });
  await page.getByRole("button", { name: "Retry sync", exact: true }).click();
  await expect.poll(() => rowCount(page, "Synced"), { timeout: 30000 }).toBe(1);
  await expect(page.getByText("Conflict", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Review online check-in" }).click();
  await expect(
    page.getByRole("button", { name: "Use my queued ratings" }),
  ).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Use my queued ratings" }).click();
  await expect.poll(() => rowCount(page, "Synced"), { timeout: 30000 }).toBe(2);
  await expect(
    page.getByRole("link", { name: /Offline logging · 0 Pending/ }),
  ).toBeVisible();
  await page.goto("/athlete/training");
  await expect(page.getByText("120 AU", { exact: false })).toHaveCount(1);
});

test("expired sessions lock pending records and another account cannot see or sync them", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(120000);
  const original =
    process.env[isMobile ? "OFFLINE_SWITCH_MOBILE" : "OFFLINE_SWITCH_DESKTOP"]!;
  const other =
    process.env[isMobile ? "OFFLINE_OTHER_MOBILE" : "OFFLINE_OTHER_DESKTOP"]!;
  await authenticate(context, baseURL!, original);
  await prepare(page);
  await context.setOffline(true);
  await page.reload();
  await logTraining(page);
  const expired =
    process.env[
      isMobile ? "OFFLINE_EXPIRED_MOBILE" : "OFFLINE_EXPIRED_DESKTOP"
    ];
  if (expired) await authenticate(context, baseURL!, expired);
  else await context.clearCookies();
  await context.setOffline(false);
  await expect(page.getByText(/Sign in online to unlock/)).toBeVisible();
  await authenticate(context, baseURL!, other);
  await page.reload();
  await expect(page.getByText("No local submissions.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Offline logging · 0 Pending/ }),
  ).toBeVisible();
  await authenticate(context, baseURL!, original);
  await page.reload();
  await expect(page.getByText("Synced", { exact: true })).toBeVisible({
    timeout: 30000,
  });
  await expect(
    page.getByRole("link", { name: /Offline logging · 0 Pending/ }),
  ).toBeVisible();
});

test("sign-out lets the athlete keep unsynced records or explicitly discard them", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(90000);
  const fixture =
    process.env[isMobile ? "OFFLINE_LOGOUT_MOBILE" : "OFFLINE_LOGOUT_DESKTOP"];
  test.skip(!fixture, "Requires an isolated revocable session");
  await authenticate(context, baseURL!, fixture!);
  await prepare(page);
  await context.setOffline(true);
  await page.reload();
  await logTraining(page);
  await page.route("**/api/offline/sync", async (route) => {
    if (route.request().method() === "POST") await route.abort("failed");
    else await route.continue();
  });
  await context.setOffline(false);
  await expect(page.getByText("Failed", { exact: true })).toBeVisible();
  await page.goto("/athlete");
  await expect(
    page.getByRole("link", { name: /Offline logging · 1 Pending/ }),
  ).toBeVisible();
  await page.locator("summary[aria-label='Profile settings']").click();
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/athlete$/);
  await expect(
    page.getByRole("link", { name: /Offline logging · 1 Pending/ }),
  ).toBeVisible();
  if (isMobile) await page.goto("/settings");
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/offline");
  await expect(page.getByText(/Sign in online to unlock/)).toBeVisible();
  const count = await page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const request = indexedDB.open("loadlens-offline");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const count = db.transaction("queue").objectStore("queue").count();
          count.onsuccess = () => {
            resolve(count.result);
            db.close();
          };
          count.onerror = () => reject(count.error);
        };
      }),
  );
  expect(count).toBe(0);
});
