import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_READINESS_E2E !== "1",
  "Requires seeded, isolated readiness test sessions",
);

test("athlete reviews an assessment and historical metrics", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  const fixture =
    process.env[
      isMobile ? "READINESS_SESSION_MOBILE" : "READINESS_SESSION_DESKTOP"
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
  const status = isMobile
    ? "Insufficient data"
    : "Green · No current coaching flags";
  await expect(page.getByText(status, { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText("Demonstration rules", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Readiness history", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Readiness assessment" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Suggested coaching action" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Data completeness" }),
  ).toBeVisible();
  await expect(page.getByText(/Assessment time unavailable/)).toHaveCount(0);
  const first = page.getByRole("button", { name: /View assessment/ }).nth(1);
  await first.click();
  const historical = page.getByRole("dialog");
  await expect(historical).toContainText("Historical assessment reconstructed");
  await historical
    .getByRole("button", {
      name: /Explain indicator · Acute-to-chronic workload ratio/,
    })
    .first()
    .click();
  await expect(page.getByText(/Compares the shorter and longer/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
