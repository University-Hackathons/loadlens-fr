import { expect, test, type Page } from "@playwright/test";
import { en } from "../../src/i18n/en";
import { si } from "../../src/i18n/si";
import { ta } from "../../src/i18n/ta";

async function switchLanguage(page: Page, label: string, language: string) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name: language, exact: true }).click();
}

test("public language selection persists and renders localized validation and fonts", async ({
  page,
  isMobile,
  context,
}) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: en.openMenu }).click();
  await switchLanguage(page, en.language, "සිංහල");
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: si.heroTitle })).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const faces = await document.fonts.load(
        '500 16px "Noto Sans Sinhala Variable"',
        "පුහුණුව",
      );
      return faces.some((face) => face.status === "loaded");
    }),
  ).toBe(true);

  await page.goto("/login");
  await expect(page).toHaveTitle(si.signInOrRegister + " | LoadLens");
  await switchLanguage(page, si.language, "தமிழ்");
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await page.getByRole("button", { name: ta.login, exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(ta.invalid);
  expect(
    await page.evaluate(async () => {
      const faces = await document.fonts.load(
        '500 16px "Noto Sans Tamil Variable"',
        "பயிற்சி",
      );
      return faces.some((face) => face.status === "loaded");
    }),
  ).toBe(true);

  if (isMobile) await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: ta.heroTitle })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cache = await caches.open("loadlens-shell-v1");
        return (
          !!navigator.serviceWorker.controller &&
          !!(await cache.match("/offline"))
        );
      }),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await expect(page.getByText("இணைப்பில்லை", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const faces = await document.fonts.load(
        '500 16px "Noto Sans Tamil Variable"',
        "பதிவு",
      );
      return faces.some((face) => face.status === "loaded");
    }),
  ).toBe(true);
});

test("an authenticated language change persists to the backend", async ({
  page,
  context,
  browser,
  baseURL,
  isMobile,
}) => {
  const session =
    process.env[
      isMobile ? "LOCALIZATION_SESSION_MOBILE" : "LOCALIZATION_SESSION_DESKTOP"
    ];
  const project = process.env.SUPABASE_URL;
  test.skip(!session || !project, "Requires isolated active athletes");
  const cookie = {
    name: "sb-" + new URL(project!).hostname.split(".")[0] + "-auth-token",
    value: session!,
    url: baseURL!,
    httpOnly: true,
  };
  await context.addCookies([cookie]);
  await page.goto("/athlete/training");
  await switchLanguage(page, en.language, "தமிழ்");
  await expect(
    page.getByRole("heading", { name: "பயிற்சியைப் பதிவு செய்" }),
  ).toBeVisible();
  await page.goto("/athlete/recovery");
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");

  const fresh = await browser.newContext({ baseURL });
  try {
    await fresh.addCookies([cookie]);
    const settings = await fresh.newPage();
    await settings.goto("/settings");
    // This browser has no language cookie. The saved selection comes from FastAPI.
    await expect(
      settings
        .getByRole("combobox", { name: en.preferred })
        .locator('[data-slot="select-value"]'),
    ).toHaveText("தமிழ்");
    await switchLanguage(settings, en.preferred, "සිංහල");
    await settings.getByRole("button", { name: en.save }).click();
    await expect(settings).toHaveURL(/\/athlete$/);
    await expect(settings.locator("html")).toHaveAttribute("lang", "si");
  } finally {
    await fresh.close();
  }
});
