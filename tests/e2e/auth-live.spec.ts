import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

// Opt-in for a disposable project delivering OTP messages to a local test inbox.
// Keep credentials and OTPs out of Playwright traces.
test.use({ trace: "off", screenshot: "off", video: "off" });
test.skip(
  process.env.LOADLENS_AUTH_E2E !== "1",
  "Requires a disposable Supabase Auth stack",
);
async function code(page: Page, email: string) {
  let value = "";
  await expect
    .poll(
      async () => {
        const response = await page.request.get(
          "http://127.0.0.1:17654/otp/" + email,
        );
        value = await response.text();
        return value;
      },
      { timeout: 15000 },
    )
    .toMatch(/^\d{6,10}$/);
  return value;
}
async function send(page: Page, fields: Record<string, string>) {
  for (const [name, value] of Object.entries(fields))
    await page.locator('input[name="' + name + '"]').fill(value);
  await page.locator('button[type="submit"]').first().click();
}
for (const scenario of ["adult", "coach", "minor"]) {
  test("Supabase account lifecycle " + scenario, async ({ page, context }) => {
    test.setTimeout(200000);
    const email = randomUUID() + "@example.test",
      password = randomUUID() + "Aa1!";
    await page.goto("/register");
    if (scenario === "coach")
      await page.getByLabel("Coach", { exact: true }).check();
    await send(page, {
      firstName: "Test",
      lastName: "Account",
      email,
      password,
    });
    await expect(page).toHaveURL(/\/verify$/);
    await send(page, { email, code: await code(page, email) });
    await expect(page).toHaveURL(/\/onboarding$/);
    await page
      .getByLabel(scenario === "minor" ? "Under 18" : "18 or older")
      .check();
    await send(page, {});
    await expect(page.locator("form").getByRole("alert")).toContainText(
      "required fields",
    );
    await page.getByRole("checkbox").check();
    await send(page, {});
    if (scenario !== "adult") {
      await expect(page).toHaveURL(/\/pending$/);
      await expect(page.locator("h1")).toContainText(
        scenario === "minor" ? "guardian" : "coaching",
      );
      await page.goto("/athlete");
      await expect(page).toHaveURL(/\/pending$/);
      await page.getByText("Sign out").click();
      await expect(page).toHaveURL(/\/login$/);
      return;
    }
    await expect(page).toHaveURL(/\/athlete$/);
    const session = async () =>
      (await context.cookies()).find((c) => c.name.includes("-auth-token"));
    const before = await session();
    expect(before?.httpOnly).toBe(true);
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).some((k) => k.includes("auth-token")),
      ),
    ).toBe(false);
    await page.reload();
    await expect(page).toHaveURL(/\/athlete$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/unauthorized$/);
    await page.goto("/settings");
    await send(page, { display_name: "Updated Name" });
    await expect(page).toHaveURL(/\/athlete$/);
    await page.locator("summary").click();
    await expect(page.getByText("Updated Name")).toBeVisible();
    await page.getByText("Sign out").click();
    await expect(page).toHaveURL(/\/login$/);
    expect(await session()).toBeUndefined();
    await send(page, { email, password: "wrong-password" });
    await expect(page.locator("form").getByRole("alert")).toContainText(
      "Incorrect",
    );
    await send(page, { email, password });
    await expect(page).toHaveURL(/\/athlete$/);
    await page.goto("/forgot-password");
    await send(page, { email });
    await expect(page).toHaveURL(/\/reset-password$/);
    const updated = randomUUID() + "Bb2!";
    await send(page, {
      email,
      password: updated,
      code: await code(page, email),
    });
    await expect(page).toHaveURL(/reset=1/);
    await send(page, { email, password: updated });
    await expect(page).toHaveURL(/\/athlete$/);
    const original = await session();
    expect(Boolean(original)).toBe(true);
    // Requires short-lived access tokens in this isolated project.
    await expect
      .poll(
        async () => {
          await page.reload();
          const refreshed = await session();
          return Boolean(
            original && refreshed && refreshed.value !== original.value,
          );
        },
        { timeout: 145000, intervals: [5000, 10000] },
      )
      .toBe(true);
    await expect(page).toHaveURL(/\/athlete$/);
    // A stale browser must not regain access by replaying a signed-out session.
    const stale = await context.cookies();
    await page.locator("summary").click();
    await page.getByText("Sign out").click();
    await expect(page).toHaveURL(/\/login$/);
    await context.addCookies(stale);
    await page.goto("/athlete");
    await expect(page).toHaveURL(/expired=1/);
    await expect(page.locator("form").getByRole("status")).toContainText(
      "session ended",
    );
  });
}
