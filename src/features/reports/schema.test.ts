import { expect, it } from "vitest";
import { reportFilters, reportPath } from "./schema";

const teamId = "2a77c592-3b94-4d9c-bca3-00e1b1fa380e";
it("sends a weekly anchor, and translates the inclusive range into the API's exclusive end", () => {
  expect(
    reportPath({ period: "week", start: "2026-12-25", end: "2026-12-25" }),
  ).toBe("reports/me?period=week&start=2026-12-25");
  expect(
    reportPath(
      { period: "season", start: "2026-10-01", end: "2026-12-31", teamId },
      true,
    ),
  ).toBe(
    `reports/teams/${teamId}/export?period=season&start=2026-10-01&until=2027-01-01`,
  );
});

it("refuses a reversed or unbounded range and unsafe team IDs", () => {
  const base = { period: "range", start: "2026-01-01", end: "2026-12-31" };
  expect(reportFilters.safeParse(base).success).toBe(true);
  expect(reportFilters.safeParse({ ...base, end: "2025-12-31" }).success).toBe(
    false,
  );
  expect(reportFilters.safeParse({ ...base, end: "2027-01-02" }).success).toBe(
    false,
  );
  expect(
    reportFilters.safeParse({ ...base, teamId: "../me/export" }).success,
  ).toBe(false);
});
