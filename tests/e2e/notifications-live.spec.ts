import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_NOTIFICATIONS_E2E !== "1",
  "Requires isolated seeded notification accounts",
);

test("notification navigation, unread state and reminder preferences", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  const fixture =
    process.env[
      isMobile
        ? "NOTIFICATIONS_SESSION_MOBILE"
        : "NOTIFICATIONS_SESSION_DESKTOP"
    ]!;
  const project = new URL(process.env.SUPABASE_URL!).hostname.split(".")[0];
  await context.addCookies([
    {
      name: "sb-" + project + "-auth-token",
      value: fixture,
      url: baseURL!,
      httpOnly: true,
    },
  ]);
  await page.addInitScript(() => {
    Object.defineProperty(Notification, "permission", {
      get: () => "denied",
      configurable: true,
    });
    Notification.requestPermission = () => {
      throw new Error("Unexpected notification permission request");
    };
  });
  await page.goto("/athlete");
  const bell = page.getByRole("button", { name: "Notifications · 2 Unread" });
  await expect(bell).toBeVisible();
  await bell.click();
  await expect(page.getByRole("link", { name: "Open inbox" })).toBeVisible();
  await page.getByRole("link", { name: "Daily wellness reminder" }).click();
  await expect(page).toHaveURL(/\/athlete\/recovery$/);
  await page.getByRole("button", { name: "Notifications · 1 Unread" }).click();
  await page.getByRole("link", { name: "Open inbox" }).click();
  await expect(
    page.getByRole("heading", { name: "Notifications", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark as unread" }).click();
  await expect(
    page.getByRole("button", { name: "Notifications · 2 Unread" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(
    page.getByRole("button", { name: "Notifications · 0 Unread" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Unread", exact: true }).click();
  await expect(page.getByText("You're all caught up.")).toBeVisible();
  await expect(
    page.getByText(/Browser notifications are blocked/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Enable on this browser" }),
  ).toBeDisabled();
  await page.getByLabel("Daily reminder time").selectOption("19");
  await expect(page.getByText("Preferences saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Daily reminder time")).toHaveValue("19");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  if (isMobile) {
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(
      page.getByRole("button", { name: "Notifications · 0 Unread" }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
  }
});
