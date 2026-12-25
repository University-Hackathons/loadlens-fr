import { expect, test, type BrowserContext } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.setTimeout(90_000);

async function signIn(
  context: BrowserContext,
  baseURL: string,
  role: "COACH" | "ATHLETE",
) {
  const session = process.env["REPORT_" + role];
  const issuer = process.env.SUPABASE_URL;
  test.skip(!session || !issuer, "Requires isolated report fixtures");
  await context.addCookies([
    {
      name: "sb-" + new URL(issuer!).hostname.split(".")[0] + "-auth-token",
      value: session!,
      url: baseURL,
      httpOnly: true,
    },
  ]);
}

test("shows athlete trends and distinguishes a missing date range", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  await signIn(context, baseURL!, "ATHLETE");
  await page.goto("/athlete/reports");
  await expect(
    page.getByRole("heading", { name: "Weekly report" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Wellness trend" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Training summary" }),
  ).toBeVisible();
  await page.getByLabel("Date range").selectOption("range");
  await page.getByLabel("Start date").fill("2024-01-01");
  await page.getByLabel("End date").fill("2024-01-03");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page
      .getByRole("region", { name: "Performance reports" })
      .getByRole("status")
      .filter({ hasText: "No observations for these filters." }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Export CSV" })).toHaveCount(0);
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("filters squad reports, downloads authorized aggregates and prints without workspace controls", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  await signIn(context, baseURL!, "COACH");
  await page.goto("/coach/reports");
  await expect(
    page.getByRole("heading", { name: "Weekly report · Falcons" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Readiness distribution" }),
  ).toBeVisible();
  await expect(page.getByText("Report Athlete", { exact: true })).toBeVisible();
  await expect(page.getByText("Report Venue", { exact: true })).toBeVisible();
  await page.getByLabel("Date range").selectOption("season");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page.getByRole("heading", { name: "Season report · Falcons" }),
  ).toBeVisible();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const download = await file;
  expect(download.suggestedFilename()).toBe("loadlens-report.csv");
  const content = await readFile((await download.path())!, "utf8");
  expect(content).toContain("section,date,metric,value");
  expect(content).toContain("UNKNOWN");
  expect(content).not.toContain("Report Athlete");
  expect(content).not.toContain("private fixture");

  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByLabel("Switch team")).toBeHidden();
  await expect(page.getByRole("button", { name: "Export CSV" })).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Heat advisory history" }),
  ).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.getByLabel("Switch team").selectOption({ label: "Z Empty squad" });
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page.getByRole("heading", { name: "Season report · Z Empty squad" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Performance reports" })
      .getByRole("status")
      .filter({ hasText: "No observations for these filters." }),
  ).toBeVisible();
  await expect(page.getByText("Report Athlete", { exact: true })).toHaveCount(
    0,
  );
});
