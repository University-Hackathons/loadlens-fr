import { expect, test } from "@playwright/test";

test("an invitation fragment survives sign-in routing without entering request URLs", async ({
  page,
}) => {
  const code = "T".repeat(32);
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url().split("#")[0]));
  await page.goto("/join#invite=" + code);
  await expect(page).toHaveURL(/\/login/);
  expect(
    await page.evaluate(() => sessionStorage.getItem("loadlens-team-invite")),
  ).toContain(code);
  expect(sent.some((url) => url.includes(code))).toBe(false);
});

test("malformed invitation stays on the join page", async ({ page }) => {
  await page.goto("/join#invite=invalid");
  await expect(page.getByRole("status")).toContainText("Check the invitation");
  expect(
    await page.evaluate(() => sessionStorage.getItem("loadlens-team-invite")),
  ).toBeNull();
});
