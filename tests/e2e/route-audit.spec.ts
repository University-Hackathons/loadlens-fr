import { expect, test } from "@playwright/test";
import { navigation } from "../../src/lib/navigation";

const protectedPaths = [
  ...Object.values(navigation)
    .flat()
    .map(({ href }) => href),
  "/athlete/analytics",
  "/athlete/readiness",
  "/coach/teams/703d9f92-55b1-4736-bc0d-de3d1219c6eb/athletes/ab0f010d-da0e-4416-b377-f97cd7790192",
  "/dashboard",
  "/notifications",
  "/settings",
  "/onboarding",
  "/pending",
];

test("signed-out direct navigation cannot reach any protected workspace", async ({
  request,
}) => {
  const results = await Promise.all(
    protectedPaths.map(async (path) => {
      const response = await request.get(path, { maxRedirects: 0 });
      return {
        path,
        status: response.status(),
        location: response.headers().location,
      };
    }),
  );
  for (const { path, status, location } of results) {
    expect([303, 307, 308], path).toContain(status);
    expect(location, path).toMatch(/\/login(?:\?|$)/);
  }
});

for (const locale of ["en", "si", "ta"]) {
  test(`public and auth routes fit at 320 px in ${locale}`, async ({
    page,
    context,
    baseURL,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 320, height: 760 });
    await context.addCookies([
      { name: "loadlens-locale", value: locale, url: baseURL! },
    ]);
    for (const path of [
      "/",
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/resend",
      "/verify",
      "/auth-error",
      "/unauthorized",
      "/join",
      "/offline",
    ]) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1").first(), path).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

test("password visibility can be toggled from the keyboard", async ({
  page,
}) => {
  await page.goto("/login");
  const toggle = page.getByRole("button", { name: "Show password" });
  await toggle.focus();
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await expect(
    page.getByRole("button", { name: "Hide password" }),
  ).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "password",
  );
});

test("workspace links resolve for their role and unknown sections do not render", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  const issuer = process.env.SUPABASE_URL;
  const roles = ["athlete", "coach", "admin"] as const;
  const sessions = roles.map(
    (role) => process.env["DEMO_TEST_" + role.toUpperCase()],
  );
  test.skip(
    !issuer || sessions.some((session) => !session),
    "Requires isolated role sessions",
  );
  test.setTimeout(120_000);
  if (isMobile) await page.setViewportSize({ width: 320, height: 760 });
  for (const [index, role] of roles.entries()) {
    await context.clearCookies();
    await context.addCookies([
      {
        name: "sb-" + new URL(issuer!).hostname.split(".")[0] + "-auth-token",
        value: sessions[index]!,
        url: baseURL!,
        httpOnly: true,
      },
    ]);
    for (const path of navigation[role].map(({ href }) => href)) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      await expect(page).toHaveURL(path);
      await expect(page.locator("h1").first(), path).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      ).toBe(true);
    }
    const response = await page.goto("/" + role + "/unknown-audit-path");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Page unavailable" }),
    ).toBeVisible();
  }
});

for (const theme of ["light", "dark"] as const) {
  test(`core text tokens meet 4.5:1 contrast in ${theme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/login");
    await expect(page.locator("html")).toHaveClass(
      new RegExp(`\\b${theme}\\b`),
    );
    const ratios = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      const luminance = (token: string) => {
        ctx.clearRect(0, 0, 1, 1);
        const color = styles.getPropertyValue("--" + token).trim();
        if (!CSS.supports("color", color))
          throw new Error("Missing color token " + token);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const rgba = ctx.getImageData(0, 0, 1, 1).data;
        if (rgba[3] !== 255) throw new Error("Expected opaque token " + token);
        const linear = Array.from(rgba.slice(0, 3), (component) => {
          const srgb = component / 255;
          return srgb <= 0.04045
            ? srgb / 12.92
            : Math.pow((srgb + 0.055) / 1.055, 2.4);
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      return [
        ["foreground", "background"],
        ["muted-foreground", "background"],
        ["muted-foreground", "card"],
        ["primary-foreground", "primary"],
        ["destructive-foreground", "destructive"],
      ].map(([foreground, background]) => {
        const a = luminance(foreground);
        const b = luminance(background);
        return {
          foreground,
          background,
          ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
        };
      });
    });
    for (const { foreground, background, ratio } of ratios) {
      expect(ratio, `${foreground} on ${background}`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });
}

test("invalid athlete registration never reaches a server action", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST")
      posts.push(new URL(request.url()).pathname);
  });
  await page.goto("/register");
  await page.getByLabel("Athlete", { exact: true }).check();
  await page.getByLabel("First name").fill("Audit");
  await page.getByLabel("Last name").fill("Athlete");
  await page.getByLabel("Email").fill("audit@example.test");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL("/register");
  expect(posts).toEqual([]);
});
