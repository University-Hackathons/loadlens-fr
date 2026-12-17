import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("coach reviews a flag and records team-scoped coaching actions", async ({
  context,
  isMobile,
  page,
}, testInfo) => {
  test.skip(
    process.env.LOADLENS_COACH_RISK_E2E !== "1",
    "Requires a seeded coach-risk backend",
  );
  const url = testInfo.project.use.baseURL;
  const supabaseUrl = process.env.SUPABASE_URL;
  const session = isMobile
    ? process.env.COACH_RISK_SESSION_MOBILE
    : process.env.COACH_RISK_SESSION_DESKTOP;
  expect(
    Boolean(url && supabaseUrl && session),
    "Coach session fixture is configured",
  ).toBe(true);
  await context.addCookies([
    {
      url: url!,
      name:
        "sb-" + new URL(supabaseUrl!).hostname.split(".")[0] + "-auth-token",
      value: session!,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/coach");
  await expect(
    page.getByRole("heading", { name: "Coach risk dashboard" }),
  ).toBeVisible();
  const team = page.getByLabel("Switch team");
  await team.selectOption({ label: "Falcons" });
  await expect(page.getByTestId("risk-count-amber")).toHaveText("1");
  const alert = page
    .getByTestId("priority-alert")
    .filter({ hasText: "Asha Player" });
  await expect(alert).toContainText("Amber");
  const review = alert.getByRole("link", { name: /Review athlete/ });
  const reviewPath = (await review.getAttribute("href"))!;
  const roster = page
    .getByRole("heading", { name: "Athlete roster" })
    .locator("xpath=ancestor::section[1]");
  await expect(roster.getByRole("link", { name: "Asha Player" })).toBeVisible();
  if (isMobile) await expect(roster.getByRole("table")).toHaveCount(0);
  else await expect(roster.getByRole("table")).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search athletes" });
  await search.fill("Nobody here");
  await search.press("Enter");
  await expect(
    page.getByText("No athletes match these filters."),
  ).toBeVisible();
  await search.fill("asha");
  await search.press("Enter");
  await expect(roster.getByRole("link", { name: "Asha Player" })).toBeVisible();
  const status = page.getByLabel("Filter by readiness");
  await status.selectOption("green");
  await expect(
    page.getByText("No athletes match these filters."),
  ).toBeVisible();
  await status.selectOption("amber");
  await expect(roster.getByRole("link", { name: "Asha Player" })).toBeVisible();
  const checkViewport = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  await checkViewport();

  await review.click();
  await expect(
    page.getByRole("heading", { name: "Asha Player" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /acute and chronic/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Wellness trends" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Logging compliance" }),
  ).toBeVisible();
  await expect(page.getByText("private wallet")).toHaveCount(0);
  await checkViewport();
  await page.getByRole("button", { name: "Acknowledge flag" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Acknowledge flag" })
    .click();
  await expect(page.getByText("Flag acknowledged.")).toBeVisible();

  const record = page.getByRole("button", {
    name: "Record adjustment or follow-up",
  });
  await record.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Coaching note").fill("   ");
  await dialog
    .getByRole("button", { name: "Save changes", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText(
    "Enter a coaching note",
  );
  await dialog
    .getByLabel("Coaching note")
    .fill("Reduce the next drill volume.");
  await dialog
    .getByRole("button", { name: "Save changes", exact: true })
    .click();
  await expect(page.getByText("Reduce the next drill volume.")).toBeVisible();
  await record.click();
  await dialog.getByLabel("Coaching actions").selectOption("follow_up");
  await dialog
    .getByLabel("Coaching note")
    .fill("Check in before the next session.");
  await dialog.getByLabel(/Follow-up date/).fill("2030-01-01");
  await dialog
    .getByRole("button", { name: "Save changes", exact: true })
    .click();
  await expect(
    page.getByText("Check in before the next session."),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Check in before the next session."),
  ).toBeVisible();
  await expect(page.getByText("Acknowledged", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Back to team dashboard" }).click();
  await expect(alert.getByText("Acknowledged")).toBeVisible();
  const tigerId = await team
    .locator("option", { hasText: "Tigers" })
    .getAttribute("value");
  await team.selectOption({ label: "Tigers" });
  await expect(
    page.getByText("No active athletes in this team yet."),
  ).toBeVisible();
  await expect(page.getByText("Asha Player")).toHaveCount(0);
  await page.goto(
    reviewPath.replace(/\/teams\/[^/]+\//, "/teams/" + tigerId + "/"),
  );
  await expect(
    page.getByRole("alert").filter({ hasText: "Unavailable for this team" }),
  ).toBeVisible();
  await expect(page.getByText("Asha Player")).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
