import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("coach plans, previews and adjusts a session and the assigned athlete logs actual training", async ({
  context,
  page,
  isMobile,
}, testInfo) => {
  test.skip(
    process.env.LOADLENS_PLANNER_E2E !== "1",
    "Requires seeded coach and athlete accounts",
  );
  test.setTimeout(90_000);
  const origin = testInfo.project.use.baseURL!;
  const project = new URL(process.env.SUPABASE_URL!).hostname.split(".")[0];
  const device = isMobile ? "MOBILE" : "DESKTOP";
  const date = process.env.PLANNER_FIXTURE_DATE!;
  const coach = process.env["PLANNER_" + device + "_COACH"];
  const athlete = process.env["PLANNER_" + device + "_ATHLETE"];
  expect(Boolean(date && coach && athlete)).toBe(true);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  async function login(session: string) {
    await context.clearCookies();
    await context.addCookies([
      {
        url: origin,
        name: "sb-" + project + "-auth-token",
        value: session,
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
  }
  const checkViewport = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  await login(coach!);
  await page.goto("/coach/sessions");
  await expect(
    page.getByRole("heading", { name: "Session planner" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Month", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Month", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Week", exact: true }).click();
  await page
    .getByRole("button", { name: "Create session", exact: true })
    .click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Check the session details" }),
  ).toBeVisible();
  await page.getByLabel("Session title").fill("Planned practice");
  await page.getByLabel("Session date").fill(date);
  await page.getByLabel("Start time").fill("10:30");
  await page.getByRole("checkbox", { name: "Asha Player" }).check();
  await expect(
    page.getByText("Estimated session load · 300 AU", { exact: true }),
  ).toBeVisible();
  const preview = page
    .getByRole("heading", { name: "Workload preview" })
    .locator("xpath=ancestor::section[1]");
  await page.getByRole("button", { name: "Update what-if preview" }).click();
  await expect(
    preview.getByText("Estimated session load · 300 AU", { exact: true }),
  ).toBeVisible();
  await expect(
    preview.getByText("Current readiness", { exact: false }),
  ).toBeVisible();
  await page.getByLabel("Duration (min) · Asha Player").fill("30");
  await page.getByLabel("Expected RPE (0–10) · Asha Player").fill("4");
  await expect(page.getByText(/Session details changed/)).toBeVisible();
  await page.getByLabel("Start time").fill("11:30");
  await page.getByRole("button", { name: "Update what-if preview" }).click();
  await expect(
    preview.getByText("Estimated session load · 120 AU", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Heat safety for this start time" }),
  ).toBeVisible();
  await checkViewport();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(
    page.getByRole("button", { name: /Planned practice.*Draft/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Planned practice.*Draft/ }).click();
  await expect(page.getByLabel("Duration (min) · Asha Player")).toHaveValue(
    "30",
  );
  await page.getByRole("button", { name: "Schedule session" }).click();
  await expect(
    page.getByRole("button", { name: /Planned practice.*Scheduled/ }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: /Planned practice.*Scheduled/ })
    .click();
  await page.getByLabel("Duration (min) · Asha Player").fill("35");
  await page.getByLabel("Start time").fill("09:30");
  await page.getByRole("button", { name: "Update what-if preview" }).click();
  await expect(
    preview.getByText("Estimated session load · 140 AU", { exact: true }),
  ).toBeVisible();
  await expect(
    preview.getByText("Other scheduled load · 0 AU", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Planned practice.*Scheduled/ }),
  ).toBeVisible();

  await login(athlete!);
  await page.goto("/athlete");
  await expect(
    page.getByText("Planned practice", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Planned estimate.*35 min.*RPE 4/)).toBeVisible();
  await page.goto("/athlete/training");
  await page.getByRole("button", { name: "30", exact: true }).click();
  await page
    .locator("label")
    .filter({ has: page.getByRole("radio", { name: "7 · Hard", exact: true }) })
    .click();
  await page.locator("summary").filter({ hasText: "Notes" }).click();
  const plan = page.locator("#log-plan");
  const option = plan.locator("option").filter({ hasText: "Planned practice" });
  const planId = (await option.getAttribute("value"))!;
  await plan.selectOption(planId);
  await expect(page.getByText(/shares the session metrics/)).toBeVisible();
  await page.getByLabel("Notes · Optional").fill("Completed planned practice");
  await page.getByRole("button", { name: "Save session", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Session saved." }),
  ).toBeVisible();
  const entry = page
    .locator("li")
    .filter({ hasText: "Completed planned practice" });
  await expect(entry).toContainText("210 AU");
  await entry.getByRole("button", { name: "Edit session" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("summary").filter({ hasText: "Notes" }).click();
  await expect(dialog.locator("#log-plan")).toHaveValue(planId);
  await dialog
    .getByRole("button", { name: "Close", exact: true })
    .first()
    .click();

  await login(coach!);
  await page.goto("/coach/sessions");
  await page.getByRole("button", { name: "Month", exact: true }).click();
  const dayFormat = new Intl.DateTimeFormat("en", {
    timeZone: "UTC",
    day: "numeric",
    weekday: "short",
  });
  const day = dayFormat.format(new Date(date + "T00:00:00Z"));
  await page
    .getByRole("button", { name: day + " · 1 session", exact: true })
    .click();
  await page
    .getByRole("button", { name: /Planned practice.*Scheduled/ })
    .click();
  await page
    .getByRole("button", { name: "Cancel session", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancel session", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Session saved." }),
  ).toBeVisible();
  await login(athlete!);
  await page.goto("/athlete");
  await expect(page.getByText("Planned practice", { exact: true })).toHaveCount(
    0,
  );
  expect(errors).toEqual([]);
});
