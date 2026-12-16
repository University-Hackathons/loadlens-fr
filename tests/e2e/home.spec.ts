import { expect, test, type Page } from "@playwright/test";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const issues: string[] = [];
  errors.set(page, issues);
  page.on("pageerror", (error) => issues.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /hydrat|didn't match|server rendered/i.test(message.text())
    )
      issues.push(message.text());
  });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("landing navigation and theme switching", async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  expect((await page.goto("/"))?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: /Track training/ }),
  ).toBeVisible();
  const root = page.locator("html");
  await expect(root).toHaveClass(/\bdark\b/);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(root).toHaveClass(/\blight\b/);
  await page.reload();
  await expect(root).toHaveClass(/\blight\b/);
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole(isMobile ? "dialog" : "navigation");
  await menu.getByRole("link", { name: "Features" }).click();
  await expect(page).toHaveURL(/#workspaces$/);
  if (!isMobile)
    await expect(menu.getByRole("link", { name: "Features" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#workspaces")).toBeInViewport();
});

test("auth pages switch without submitting credentials", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/register$/);
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await expect(page.locator("form").getByRole("status")).toContainText(
    "not available yet",
  );
  await page.getByRole("link", { name: /Already have/ }).click();
  await expect(page).toHaveURL(/\/login$/);
  const password = page.getByLabel("Password", { exact: true });
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator("form").getByRole("status")).toContainText(
    "not available yet",
  );
  await expect(page).toHaveURL(/\/login$/);
  expect(posts).toEqual([]);
  await page.getByRole("link", { name: "Back to Home" }).click();
  await expect(page).toHaveURL("/");
});

test("locale selection persists across routes", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "සිංහල" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await expect(page.locator("h1")).toContainText("පුහුණුව");
});

for (const [role, section] of [
  ["athlete", "training"],
  ["coach", "team"],
  ["admin", "users"],
]) {
  test(role + " navigation", async ({ page, isMobile }) => {
    await page.goto("/" + role);
    const nav = isMobile
      ? page.getByTestId("mobile-bottom-nav")
      : page.locator('[data-slot="sidebar"]');
    await expect(nav).toBeVisible();
    if (!isMobile) {
      await page.getByRole("button", { name: "Toggle sidebar" }).click();
      await expect(nav).toHaveAttribute("data-state", "collapsed");
      await page.reload();
      await expect(nav).toHaveAttribute("data-state", "collapsed");
      await page.getByRole("button", { name: "Toggle sidebar" }).click();
      await expect(nav).toHaveAttribute("data-state", "expanded");
    }
    const href = "/" + role + "/" + section;
    await nav.locator('a[href="' + href + '"]').click();
    await expect(page).toHaveURL(href);
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      href,
    );
    await expect(page.getByRole("heading")).toContainText(
      new RegExp(role, "i"),
    );
  });
}

test("the template auth route handles both modes and keeps only local return paths", async ({
  page,
}) => {
  await page.goto("/auth?mode=register&returnTo=%2Fcoach%2Fteam");
  await expect(page).toHaveTitle("Sign in or register | LoadLens");
  await expect(
    page.getByRole("heading", { name: "Create Account" }),
  ).toBeVisible();
  await expect(page.getByLabel("First name")).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Preferred language" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Already have/ }).click();
  await expect(page).toHaveURL("/login?returnTo=%2Fcoach%2Fteam");
  await expect(page.getByRole("link", { name: "Sign up" })).toHaveAttribute(
    "href",
    "/register?returnTo=%2Fcoach%2Fteam",
  );
  await page.goto("/auth?returnTo=https%3A%2F%2Fexample.org");
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toHaveAttribute(
    "href",
    "/register",
  );
  await expect(page.locator("form")).toHaveCount(1);
});
