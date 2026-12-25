import { expect, test, type BrowserContext } from "@playwright/test";

test.use({
  trace: "off",
  screenshot: "off",
  video: "off",
  actionTimeout: 12_000,
});
test.setTimeout(90_000);

async function signIn(
  context: BrowserContext,
  baseURL: string,
  fixture: string,
) {
  const value = process.env[fixture];
  const issuer = process.env.SUPABASE_URL;
  test.skip(
    !value || !issuer,
    "Requires an isolated authenticated admin fixture",
  );
  await context.addCookies([
    {
      name: "sb-" + new URL(issuer!).hostname.split(".")[0] + "-auth-token",
      value: value!,
      url: baseURL,
      httpOnly: true,
    },
  ]);
}

test("redirects a signed-out visitor to login", async ({ page }) => {
  await page.goto("/admin/teams");
  await expect(page).toHaveURL(/\/login(?:\?|$)/);
});

test("blocks an authenticated athlete from admin routes", async ({
  page,
  context,
  baseURL,
}) => {
  await signIn(context, baseURL!, "ADMIN_TEST_ATHLETE");
  for (const section of ["", "/coaches", "/privacy", "/audit"]) {
    await page.goto("/admin" + section);
    await expect(page).toHaveURL(/\/unauthorized$/);
  }
});

test("admin can review queues, search, paginate and audit account actions", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  await signIn(context, baseURL!, "ADMIN_TEST_OPERATOR");
  const candidate = isMobile ? "Mobile Applicant" : "Desktop Applicant";
  const pending = isMobile ? "Mobile Deletion" : "Desktop Deletion";
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Platform overview" }),
  ).toBeVisible();
  await expect(page.getByText("Accounts", { exact: true })).toBeVisible();
  if (isMobile) {
    await page.setViewportSize({ width: 320, height: 710 });
    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: "Institutions" }),
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Coach approvals" })
      .click();
  } else {
    await page
      .getByRole("link", { name: "Coach approvals", exact: true })
      .click();
  }
  const search = async (name: string) => {
    await page.getByRole("searchbox", { name: "Search" }).fill(name);
    await page.getByRole("button", { name: "Search", exact: true }).click();
  };
  await search(candidate);
  const row = page.getByRole("row", { name: new RegExp(candidate) });
  const confirm = async (title: string) => {
    const dialog = page.getByRole("dialog", { name: title, exact: true });
    const button = dialog.getByRole("button", { name: "Confirm", exact: true });
    await expect(button).toBeVisible();
    await button.click();
    await expect(dialog).toBeHidden();
  };
  await row.getByRole("button", { name: "Approve coach" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Approve coach" }).click();
  await confirm("Approve coach");
  await expect(row).toHaveCount(0);

  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(
    page.getByRole("button", { name: "Previous page" }),
  ).toBeEnabled();
  await search(candidate);
  await expect(row.getByText("Coach", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Disable account" }).click();
  await confirm("Disable account");
  await expect(row.getByText("Disabled", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Restore account" }).click();
  await confirm("Restore account");
  await expect(row.getByText("Active", { exact: true })).toBeVisible();

  await page.goto("/admin/privacy");
  await search(pending);
  await page
    .getByRole("row", { name: new RegExp(pending) })
    .getByRole("button", { name: "Mark request reviewed" })
    .click();
  await confirm("Mark request reviewed");
  await page.getByLabel("Status", { exact: true }).selectOption("reviewed");
  await expect(
    page.getByRole("row", { name: new RegExp(pending) }),
  ).toBeVisible();

  await page.goto("/admin/audit");
  await page.getByLabel("Event", { exact: true }).selectOption("approve");
  await expect(
    page.getByRole("cell", { name: "Approve coach", exact: true }).first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
