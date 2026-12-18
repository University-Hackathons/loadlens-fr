import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("coach previews venue forecasts and compares the four heat recommendations", async ({
  context,
  isMobile,
  page,
}, testInfo) => {
  test.skip(
    process.env.LOADLENS_HEAT_E2E !== "1",
    "Requires the seeded heat backend",
  );
  const origin = testInfo.project.use.baseURL!;
  const supabase = process.env.SUPABASE_URL!;
  const session = isMobile
    ? process.env.HEAT_SESSION_MOBILE
    : process.env.HEAT_SESSION_DESKTOP;
  const date = process.env.HEAT_FIXTURE_DATE!;
  expect(
    Boolean(session && origin && supabase && date),
    "Fixture is configured",
  ).toBe(true);
  await context.addCookies([
    {
      url: origin,
      name: "sb-" + new URL(supabase).hostname.split(".")[0] + "-auth-token",
      value: session!,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/coach");
  await expect(
    page.getByRole("heading", { name: "Heat overview" }),
  ).toBeVisible();
  await expect(page.getByText("A Review Field", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Open heat advisor" }).click();
  await expect(
    page.getByRole("heading", { name: "Heat safety advisor" }),
  ).toBeVisible();
  const section = (name: string) =>
    page
      .getByRole("heading", { name, exact: true })
      .locator("xpath=ancestor::section[1]");
  const weather = section("Weather overview");
  const recommendation = section("Heat recommendation");
  const guidance = section("Reviewed hydration and rest guidance");
  const venue = page.getByLabel("Training venue");
  const submit = () =>
    page.getByRole("button", { name: "Check forecast", exact: true }).click();
  const checkForecast = async (time: string, status: string) => {
    await page.getByLabel("Session time").fill(time);
    await submit();
    await expect(
      recommendation.getByText(status, { exact: true }),
    ).toBeVisible();
  };

  await page.getByLabel("Session date").fill(date);
  await checkForecast("09:30", "GO");
  await expect(weather.getByRole("link", { name: "Open-Meteo" })).toBeVisible();
  await expect(weather.getByText("Last updated")).toBeVisible();
  await expect(weather.getByText("0 W/m²")).toBeVisible();
  await expect(
    recommendation.getByText("Estimated shade heat index"),
  ).toBeVisible();
  await expect(
    recommendation.getByText("No on-site measurement is available here."),
  ).toBeVisible();
  await expect(guidance.getByText(/Allow enough break time/)).toBeVisible();
  await expect(guidance.getByText(/designated cooling area/)).toBeVisible();
  await expect(page.getByTestId("hourly-forecast-chart")).toBeVisible();
  await page.getByLabel("Forecast metric").selectOption("solar");
  await page.getByText("View hourly data").click();
  await expect(section("Hourly forecast").getByRole("table")).toBeVisible();
  const comparison = section("Compare training times");
  await expect(comparison.getByText("CAUTION", { exact: true })).toBeVisible();
  await expect(comparison.getByText("STOP", { exact: true })).toBeVisible();
  await comparison
    .getByRole("button", { name: /Use this time.*10:30/ })
    .click();
  await expect(
    recommendation.getByText("CAUTION", { exact: true }),
  ).toBeVisible();
  await expect(
    recommendation.getByText(/reached the reviewed caution threshold/),
  ).toBeVisible();
  await checkForecast("11:30", "STOP");
  await expect(
    guidance.getByText(/Reviewed guidance is unavailable/),
  ).toBeVisible();
  await checkForecast("12:30", "UNKNOWN");
  await expect(
    recommendation.getByText(/forecast inputs are missing/),
  ).toBeVisible();
  await expect(weather.getByText(/forecast inputs are missing/)).toBeVisible();
  await expect(comparison.getByText("GO", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));

  await venue.selectOption({ label: "B Stale Field" });
  await expect(weather.getByText(/forecast is out of date/)).toBeVisible();
  await expect(
    recommendation.getByText("UNKNOWN", { exact: true }),
  ).toBeVisible();
  await expect(recommendation.getByText("GO", { exact: true })).toHaveCount(0);
  await venue.selectOption({ label: "C Unavailable Field" });
  await expect(
    weather.getByText(/Forecast unavailable for this venue and time/),
  ).toBeVisible();
  await expect(
    recommendation.getByText("UNKNOWN", { exact: true }),
  ).toBeVisible();
  await expect(recommendation.getByText("GO", { exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});
