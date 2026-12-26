import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_TEAM_E2E !== "1",
  "Requires isolated coach and athlete accounts",
);

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function login(page: Page, role: "coach" | "athlete") {
  const prefix = "TEAM_" + role.toUpperCase();
  await page.goto("/login");
  await page.locator('[name="email"]').fill(process.env[prefix + "_EMAIL"]!);
  await page
    .locator('[name="password"]')
    .fill(process.env[prefix + "_PASSWORD"]!);
  await button(page, "Sign in").click();
  if (role === "coach") await expect(page).toHaveURL("/coach");
}
async function submit(page: Page) {
  const dialog = page.getByRole("dialog");
  await dialog.locator('button[type="submit"]').click();
  await expect(dialog).toHaveCount(0);
}
async function responsive(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
test("coach and athlete manage a team across two sessions", async ({
  page: coach,
  browser,
  isMobile,
  baseURL,
}) => {
  test.setTimeout(90000);
  const athlete = await browser.newPage({
    baseURL,
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 900 },
  });
  const name = "Squad " + randomUUID().slice(0, 8);
  const device = isMobile ? "MOBILE" : "DESKTOP";
  const issuer = process.env.SUPABASE_URL;
  const coachSession = process.env[`TEAM_SESSION_${device}_COACH`];
  const athleteSession = process.env[`TEAM_SESSION_${device}_ATHLETE`];
  const cookie = (value: string) => ({
    name: "sb-" + new URL(issuer!).hostname.split(".")[0] + "-auth-token",
    value,
    url: baseURL!,
    httpOnly: true,
  });
  if (issuer && coachSession && athleteSession) {
    await coach.context().addCookies([cookie(coachSession)]);
  } else {
    await login(coach, "coach");
  }
  await coach.goto("/coach/team");
  async function create(title: string) {
    await button(coach, "Create team").click();
    await coach.getByLabel("Team name").fill(title);
    await coach.getByLabel("Sport", { exact: true }).fill("Cricket");
    await coach.getByLabel("School or club").fill("Test college");
    await submit(coach);
    await expect(
      coach
        .locator('[data-slot="card-title"]')
        .getByText(title, { exact: true })
        .or(
          coach.locator('[data-slot="card-title"]').filter({ hasText: title }),
        )
        .first(),
    ).toBeVisible();
  }
  await create(name);
  await button(coach, "Edit team").click();
  await coach.locator("#description").fill("Practice group");
  await submit(coach);
  await expect(coach.getByText("Practice group")).toBeVisible();
  await button(coach, "Add venue").click();
  await coach.getByLabel("Venue name").fill("Ground");
  await coach.getByLabel("Latitude").fill("6.9");
  await coach.getByLabel("Longitude").fill("79.8");
  await submit(coach);
  await button(coach, "Edit venue Ground").click();
  await coach.getByLabel("Venue name").fill("Main ground");
  await submit(coach);
  await expect(coach.getByText("Main ground", { exact: true })).toBeVisible();
  await responsive(coach);
  const switcher = coach.getByLabel("Switch team");
  const id = await switcher.inputValue();
  await create(name + " B");
  await switcher.selectOption(id);
  await expect(coach.getByText("Practice group")).toBeVisible();
  await button(coach, "Invite athletes").click();
  await button(coach, "Generate join code").click();
  const field = coach.getByLabel("Join code", { exact: true });
  const first = await field.inputValue();
  await button(coach, "Regenerate code").click();
  await button(coach, "Regenerate code").click();
  await expect
    .poll(
      async () =>
        (await field.count()) !== 0 && (await field.inputValue()) !== first,
    )
    .toBe(true);
  const code = await field.inputValue();
  const link = await coach
    .locator("input[aria-label='Copy invitation link']")
    .inputValue();
  expect(link.endsWith("/join#invite=" + code)).toBe(true);
  await expect(coach.locator('[role="dialog"] svg path')).not.toHaveCount(0);
  await responsive(coach);
  await coach.keyboard.press("Escape");
  await athlete.goto(link);
  await expect(athlete).toHaveURL(/\/login/);
  if (issuer && coachSession && athleteSession) {
    await athlete.context().addCookies([cookie(athleteSession)]);
    await athlete.goto(link);
  } else {
    await login(athlete, "athlete");
  }
  await expect(athlete).toHaveURL("/athlete/teams");
  const input = athlete.getByLabel("Join code or invitation link");
  await expect(input).toBeVisible();
  expect((await input.inputValue()) === code).toBe(true);
  await input.fill(first);
  await athlete.getByRole("dialog").locator('button[type="submit"]').click();
  await expect(athlete.getByRole("dialog").getByRole("alert")).toBeVisible();
  await input.fill(code);
  await submit(athlete);
  await expect(athlete.getByText("Main ground", { exact: true })).toBeVisible();
  await expect(athlete.getByText("Coach Silva", { exact: true })).toBeVisible();
  await expect(athlete.getByText("Squad roster")).toHaveCount(0);
  await responsive(athlete);
  await button(coach, "Refresh roster").click();
  await expect(coach.getByText("Nimal Athlete", { exact: true })).toBeVisible();
  await coach.getByLabel("Search by name").fill("no match");
  await expect(
    coach.getByText("No athletes match these filters."),
  ).toBeVisible();
  await coach.getByLabel("Search by name").fill("nimal");
  await responsive(coach);
  await button(athlete, "Leave team").click();
  await submit(athlete);
  await expect(athlete.getByText("You left the team.")).toBeVisible();
  await button(athlete, "Join team").click();
  await input.fill(link);
  await submit(athlete);
  await expect(athlete.getByText("You joined the team.")).toBeVisible();
  await button(coach, "Remove athlete Nimal Athlete").click();
  await submit(coach);
  await coach.getByLabel("Filter by membership").selectOption("removed");
  await expect(coach.getByText("Nimal Athlete", { exact: true })).toBeVisible();
  await athlete.reload();
  await expect(
    athlete.getByLabel("Switch team").locator('option[value="' + id + '"]'),
  ).toHaveCount(0);
  await button(coach, "Remove venue Main ground").click();
  await submit(coach);
  await expect(coach.getByText("No training venues added yet.")).toBeVisible();
  await button(coach, "Revoke invitation").click();
  await submit(coach);
  await expect(button(coach, "Revoke invitation")).toHaveCount(0);
  await button(coach, "Archive team").click();
  await submit(coach);
  await expect(switcher.locator('option[value="' + id + '"]')).toHaveCount(0);
  await athlete.close();
});
