import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_WELLNESS_E2E !== "1",
  "Requires two fresh isolated athlete accounts",
);

test("athlete completes and updates today’s wellness check-in", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  const target = isMobile ? "MOBILE" : "DESKTOP";
  const fixture = process.env["WELLNESS_SESSION_" + target];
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
    await page
      .getByLabel("Email")
      .fill(process.env["WELLNESS_EMAIL_" + target]!);
    await page
      .locator('[name="password"]')
      .fill(process.env["WELLNESS_PASSWORD_" + target]!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/athlete$/);
  }
  await page.goto("/athlete");
  await page
    .getByRole("link", { name: "Daily wellness check-in", exact: true })
    .click();
  const status = page.getByTestId("wellness-status");
  await expect(status).toHaveText("Not completed today");
  const save = page.getByRole("button", { name: "Save check-in", exact: true });
  await save.click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "all five",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const started = Date.now();
  for (const [question, value] of [
    ["Sleep quality", "4"],
    ["Muscle soreness", "2"],
    ["Fatigue", "3"],
    ["Stress", "2"],
    ["Mood", "5"],
  ]) {
    await page
      .getByRole("group", { name: question, exact: true })
      .getByRole("radio", { name: value, exact: true })
      .check();
  }
  await save.click();
  await expect(status).toHaveText("Completed today");
  await expect(
    page.getByText("Check-in saved.", { exact: true }),
  ).toBeVisible();
  expect(Date.now() - started).toBeLessThan(15_000);
  await expect(page.getByText("Completed · Sleep quality 4/5")).toBeVisible();
  await expect(page.getByText("No check-in", { exact: true })).toHaveCount(6);
  await page.getByRole("button", { name: "Update today’s check-in" }).click();
  const mood = page.getByRole("group", { name: "Mood", exact: true });
  await expect(
    mood.getByRole("radio", { name: "5", exact: true }),
  ).toBeChecked();
  await mood.getByRole("radio", { name: "3", exact: true }).check();
  await page.getByText("Add optional notes", { exact: true }).click();
  await expect(page.getByText(/Notes are private/)).toBeVisible();
  await page.getByLabel("Notes", { exact: true }).fill("Rested after practice");
  await save.click();
  await expect(
    page.getByText("Check-in saved.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(status).toHaveText("Completed today");
  await page.getByLabel("Wellness trend").selectOption("mood");
  await page.getByText("Completed · Mood 3/5").click();
  await expect(page.getByText("Rested after practice")).toBeVisible();
  await page.getByLabel("History period").selectOption("30");
  await expect(page.getByText("No check-in", { exact: true })).toHaveCount(29);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
