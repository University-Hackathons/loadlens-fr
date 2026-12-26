import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_TRAINING_E2E !== "1",
  "Requires an isolated athlete account",
);

test("athlete quickly logs, filters, edits and deletes training", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  const fixture =
    process.env[
      isMobile ? "TRAINING_SESSION_MOBILE" : "TRAINING_SESSION_DESKTOP"
    ] ?? process.env.TRAINING_TEST_SESSION;
  if (fixture) {
    const project = new URL(process.env.SUPABASE_URL!).hostname.split(".")[0];
    await context.addCookies([
      {
        name: "sb-" + project + "-auth-token",
        value: fixture,
        url: baseURL!,
        httpOnly: true,
      },
    ]);
  } else {
    await page.goto("/login");
    await page.getByLabel("Email").fill(process.env.TRAINING_ATHLETE_EMAIL!);
    await page
      .locator('[name="password"]')
      .fill(process.env.TRAINING_ATHLETE_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
  }
  await page.goto("/athlete");
  await page.getByRole("link", { name: "Log training", exact: true }).click();
  await expect(page).toHaveURL(/\/athlete\/training/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const save = page.getByRole("button", { name: "Save session", exact: true });
  await save.click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Check duration",
  );
  const quickLogStarted = Date.now();
  await page.getByRole("button", { name: "30", exact: true }).click();
  await page
    .locator("label")
    .filter({ has: page.getByRole("radio", { name: "7 · Hard", exact: true }) })
    .click();
  await expect(page.locator("output")).toContainText("210 AU");
  const note = "Session " + randomUUID();
  await page.locator("summary").filter({ hasText: "Notes" }).click();
  await page.getByLabel("Notes · Optional").fill(note);
  const plan = page.locator("#log-plan");
  if ((await plan.locator("option").count()) > 1)
    await plan.selectOption({ index: 1 });
  await save.evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(
    page.getByRole("status").filter({ hasText: "Session saved." }),
  ).toBeVisible();
  expect(Date.now() - quickLogStarted).toBeLessThan(30_000);
  const entry = page.locator("li").filter({ hasText: note });
  await expect(entry).toHaveCount(1);
  await page.locator("#history-activity").selectOption("strength");
  await expect(entry).toHaveCount(0);
  await page.locator("#history-activity").selectOption("practice");
  await expect(entry).toHaveCount(1);
  await entry.getByRole("button", { name: "Edit session" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "45", exact: true }).click();
  await dialog
    .locator("label")
    .filter({ has: page.getByRole("radio", { name: "0 · Rest", exact: true }) })
    .click();
  await expect(dialog.locator("output")).toContainText("0 AU");
  await dialog.getByRole("button", { name: "Save session" }).click();
  await expect(entry).toContainText("0 AU");
  await entry.getByRole("button", { name: "Delete session" }).click();
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(entry).toHaveCount(1);
  await entry.getByRole("button", { name: "Delete session" }).click();
  await dialog
    .getByRole("button", { name: "Delete session", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Session deleted." }),
  ).toBeVisible();
  await expect(entry).toHaveCount(0);
});
