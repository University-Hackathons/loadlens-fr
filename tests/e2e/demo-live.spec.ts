import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("demonstration starts with real data in all three workspaces", async ({
  browser,
  baseURL,
  isMobile,
}) => {
  const issuer = process.env.SUPABASE_URL;
  const athlete = process.env.DEMO_TEST_ATHLETE;
  const coach = process.env.DEMO_TEST_COACH;
  const admin = process.env.DEMO_TEST_ADMIN;
  test.skip(
    !issuer || !athlete || !coach || !admin,
    "Requires seeded demo sessions",
  );
  const scenarios = [
    {
      session: athlete!,
      path: "/athlete",
      headings: ["Hello, Asha Demo", "Weekly training load"],
      content: "Demo afternoon practice",
    },
    {
      session: coach!,
      path: "/coach/reports",
      headings: ["Weekly report · Demo Falcons", "Readiness distribution"],
      content: "Asha Demo",
    },
    {
      session: admin!,
      path: "/admin/coaches",
      headings: ["Coach approvals"],
      content: "Coach Applicant Demo",
    },
  ];
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      baseURL,
      viewport: isMobile
        ? { width: 360, height: 800 }
        : { width: 1280, height: 900 },
      isMobile,
      hasTouch: isMobile,
      serviceWorkers: "block",
    });
    try {
      await context.addCookies([
        {
          name: "sb-" + new URL(issuer!).hostname.split(".")[0] + "-auth-token",
          value: scenario.session,
          url: baseURL!,
          httpOnly: true,
        },
      ]);
      const page = await context.newPage();
      await page.goto(scenario.path);
      await expect(
        page.getByRole("complementary", {
          name: "Demo environment · Synthetic records",
        }),
      ).toBeVisible();
      for (const name of scenario.headings) {
        await expect(
          page.getByRole("heading", { name, exact: true }),
        ).toBeVisible();
      }
      await expect(
        page.getByText(scenario.content, { exact: true }).first(),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    } finally {
      await context.close();
    }
  }
});
