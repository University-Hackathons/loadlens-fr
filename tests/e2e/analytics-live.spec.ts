import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_ANALYTICS_E2E !== "1",
  "Requires a disposable athlete with the analytics fixture",
);

test("athlete reviews analytics and confirms a rest day", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(60_000);
  const fixture =
    process.env[
      isMobile ? "ANALYTICS_SESSION_MOBILE" : "ANALYTICS_SESSION_DESKTOP"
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
  await page.goto("/athlete");
  await page
    .getByRole("link", { name: "View training analytics", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Weekly training load" }),
  ).toBeVisible();
  await expect(
    page.getByText("Insufficient history", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Training monotony" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Training strain" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Logging completeness" }),
  ).toBeVisible();
  const chart = page.locator("section").filter({
    has: page.getByRole("heading", {
      name: "Daily session load",
      exact: true,
    }),
  });
  await chart.getByText("View data table", { exact: true }).click();
  await expect(
    chart.getByRole("table").getByText("Missing data").first(),
  ).toBeVisible();
  await expect(
    chart.getByRole("table").getByText("150", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Explain metric · Daily session load",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toContainText("confirmed rest day");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close", exact: true })
    .click();
  const wellness = page.getByLabel("Wellness metric");
  if (await wellness.locator("option[value=mood]").count())
    await wellness.selectOption("mood");
  const restRows = chart
    .getByRole("table")
    .getByText("Confirmed rest", { exact: true });
  const priorRestDays = await restRows.count();
  await page
    .getByRole("button", { name: "Record a rest day", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  const confirm = dialog.getByRole("button", { name: "Confirm rest day" });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("checkbox").check();
  await confirm.click();
  await expect(
    page.getByText("Rest day recorded.", { exact: true }),
  ).toBeVisible();
  await expect(restRows).toHaveCount(priorRestDays + 1);
  const to = page.getByLabel("End date", { exact: true });
  const from = page.getByLabel("Start date", { exact: true });
  const current = await to.inputValue();
  const shift = (days: number) =>
    new Date(Date.parse(current + "T00:00:00Z") + days * 86_400_000)
      .toISOString()
      .slice(0, 10);
  await from.fill(shift(-9));
  await to.fill(shift(-3));
  await page.getByRole("button", { name: "Apply dates" }).click();
  const monotony = page
    .locator('[data-slot="card"]')
    .filter({
      has: page.getByRole("heading", {
        name: "Training monotony",
        exact: true,
      }),
    })
    .last();
  await expect(monotony.getByText("Undefined", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
