import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("athlete controls reporting visibility and coach acknowledges and follows up", async ({
  context,
  page,
  isMobile,
}, testInfo) => {
  test.skip(
    process.env.LOADLENS_INJURY_E2E !== "1",
    "Requires isolated accounts and an active team",
  );
  test.setTimeout(60_000);
  const origin = testInfo.project.use.baseURL!;
  const project = new URL(process.env.SUPABASE_URL!).hostname.split(".")[0];
  const device = isMobile ? "MOBILE" : "DESKTOP";
  const coach = process.env["INJURY_" + device + "_COACH"]!;
  const athlete = process.env["INJURY_" + device + "_ATHLETE"]!;
  expect(Boolean(coach && athlete)).toBe(true);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const narrative = "Private personal description " + device;
  const followup = "Let's check in together tomorrow " + device;
  async function login(session: string) {
    await page.goto("about:blank");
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
  const viewport = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  const dialog = page.getByRole("dialog");
  await login(athlete);
  await page.goto("/athlete");
  await page.getByRole("link", { name: "Report pain", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pain and injury reports" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Check the selected area",
  );
  await page.getByLabel("Body area").selectOption("knee");
  await page
    .locator("label")
    .filter({ has: page.getByRole("radio", { name: "6", exact: true }) })
    .click();
  await page.getByLabel("Description (optional)").fill(narrative);
  await page
    .getByRole("checkbox", { name: /I agree to record this pain report/ })
    .check();
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.getByText("Your report has been saved.")).toBeVisible();
  await expect(page.getByText("Only me", { exact: true })).toBeVisible();
  await viewport();
  await page.goto("/athlete");
  await page.getByRole("button", { name: "View assessment" }).click();
  await expect(
    dialog.getByText("Reported pain flag", { exact: true }).first(),
  ).toBeVisible();

  await login(coach);
  await page.goto("/coach/injuries");
  await expect(
    page.getByText("There are no shared reports for this selection."),
  ).toBeVisible();

  await login(athlete);
  await page.goto("/athlete/pain");
  await page.getByRole("button", { name: "View report" }).click();
  await expect(dialog.getByText(narrative)).toBeVisible();
  await dialog
    .getByLabel("Choose a team to share with")
    .selectOption({ label: "Falcons" });
  await dialog.getByRole("button", { name: "Confirm sharing" }).click();
  await expect(
    dialog.getByRole("button", { name: "Stop sharing" }),
  ).toBeVisible();

  await login(coach);
  await page.goto("/coach/injuries");
  await expect(page.getByText("Asha Player", { exact: true })).toBeVisible();
  const team = page.getByLabel("Switch team");
  await team.selectOption({ label: "Tigers" });
  await expect(
    page.getByText("There are no shared reports for this selection."),
  ).toBeVisible();
  await team.selectOption({ label: "Falcons" });
  await expect(page.getByText("Asha Player", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "View report" }).click();
  await expect(dialog.getByText("Knee", { exact: true })).toBeVisible();
  await expect(dialog.getByText("6/10", { exact: true })).toBeVisible();
  await expect(dialog.getByText(narrative)).toHaveCount(0);
  await dialog.getByRole("button", { name: "Acknowledge report" }).click();
  await expect(
    dialog.getByRole("button", { name: "Save follow-up" }),
  ).toBeVisible();
  await dialog.getByLabel(/Follow-up note/).fill(followup);
  await dialog.getByRole("button", { name: "Save follow-up" }).click();
  await expect(dialog.getByText(followup, { exact: true })).toBeVisible();
  await viewport();

  await page.goto("/coach/team");
  await expect(page.getByText(narrative)).toHaveCount(0);
  await expect(page.getByText(followup)).toHaveCount(0);

  await login(athlete);
  await page.goto("/athlete/pain");
  await page.getByRole("button", { name: "View report" }).click();
  await expect(dialog.getByText(narrative)).toBeVisible();
  await expect(dialog.getByText(followup)).toBeVisible();
  await dialog.getByLabel("Report status").selectOption("monitoring");
  await dialog.getByLabel("Pain severity").fill("4");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog.getByText("4/10", { exact: true })).toBeVisible();
  await expect(
    dialog.getByText("Monitoring", { exact: true }).first(),
  ).toBeVisible();

  await login(coach);
  await page.goto("/coach/injuries");
  await page.getByLabel("Report status").selectOption("active");
  await expect(
    page.getByText("There are no shared reports for this selection."),
  ).toBeVisible();
  await page.getByLabel("Report status").selectOption("monitoring");
  await expect(page.getByText("Asha Player", { exact: true })).toBeVisible();

  await login(athlete);
  await page.goto("/athlete/pain");
  await page.getByRole("button", { name: "View report" }).click();
  await dialog.getByRole("button", { name: "Stop sharing" }).click();
  await expect(dialog.getByText("Only me", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Close report" }).click();
  await dialog.getByRole("button", { name: "Confirm closing" }).click();
  await expect(dialog.getByText("Closed", { exact: true })).toBeVisible();

  await login(coach);
  await page.goto("/coach/injuries");
  await expect(
    page.getByText("There are no shared reports for this selection."),
  ).toBeVisible();
  await login(athlete);
  await page.goto("/athlete/pain");
  await page.getByRole("button", { name: "View report" }).click();
  await expect(dialog.getByText("Closed", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Delete my report" }).click();
  await dialog.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(
    page.getByText("You haven't recorded any reports yet."),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
