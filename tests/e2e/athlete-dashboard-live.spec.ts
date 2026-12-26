import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_DASHBOARD_E2E !== "1",
  "Requires isolated dashboard athlete sessions",
);

test.beforeEach(async ({ context, baseURL, isMobile }) => {
  const fixture =
    process.env[
      isMobile ? "DASHBOARD_SESSION_MOBILE" : "DASHBOARD_SESSION_DESKTOP"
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
});

test("shows the real athlete dashboard with working daily actions", async ({
  page,
  isMobile,
}) => {
  test.setTimeout(60_000);
  await page.goto("/athlete");
  await expect(
    page.getByRole("heading", { name: "Hello, Analytics Test" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Log training" }),
  ).toHaveAttribute("href", "/athlete/training#quick-log");
  await expect(
    page.getByRole("heading", { name: "Weekly training load" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Acute and chronic EWMA" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Wellness trends" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("heading", { name: /notifications|injury/i }),
  ).toHaveCount(0);
  if (isMobile) {
    await expect(
      page.getByText("Not completed today", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Your logged sessions will appear here.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("No upcoming sessions are assigned.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("You haven’t joined a team yet.", { exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Check in now" }).click();
    await expect(page).toHaveURL(/\/athlete\/recovery$/);
  } else {
    await expect(
      page.getByText("Completed today", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Morning nets", { exact: true })).toBeVisible();
    await expect(page.getByText("100 AU").first()).toBeVisible();
    await page
      .getByRole("button", { name: "View assessment", exact: true })
      .click();
    await expect(
      page
        .getByRole("dialog")
        .getByRole("heading", { name: "Suggested coaching action" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByLabel("Switch team").selectOption({ label: "Tigers" });
    await page.getByRole("link", { name: "Open team", exact: true }).click();
    await expect(page).toHaveURL(/\/athlete\/teams\?team=/);
    await expect(
      page.getByText("Tigers", { exact: true }).last(),
    ).toBeVisible();
  }
});

test.describe("dashboard failures", () => {
  test.use({ serviceWorkers: "block" });
  test("retains daily navigation during loading and recovers after a request failure", async ({
    page,
  }) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/athlete", async (route) => {
      if (
        route.request().method() !== "POST" ||
        !route.request().headers()["next-action"]
      ) {
        await route.continue();
        return;
      }
      await gate;
      await route.abort("failed");
    });
    try {
      await page.goto("/athlete");
      await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Log training" }),
      ).toBeEnabled();
    } finally {
      release();
    }
    await expect(page.locator("p[role=alert]")).toContainText(
      "Couldn’t load your dashboard.",
    );
    await page.unroute("**/athlete");
    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Weekly training load" }),
    ).toBeVisible();
  });
});
