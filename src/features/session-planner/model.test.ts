import { expect, it } from "vitest";
import {
  calendarRange,
  estimatedLoad,
  movePeriod,
  planDraft,
  toSessionAt,
} from "./model";
import { buildInput } from "./schema";

it("uses Monday weeks, calendar month boundaries and valid leap dates", () => {
  const week = calendarRange("2026-12-18", "week");
  expect(week.days[0]).toBe("2026-12-14");
  expect(week.until).toBe("2026-12-21");
  const month = calendarRange("2028-02-29", "month");
  expect(month.days).toContain("2028-02-29");
  expect(month.days.length % 7).toBe(0);
  expect(movePeriod("2026-12-31", "month", 1)).toBe("2027-01-01");
});

it("builds a timezone-aware proposal and preserves a zero intensity override", () => {
  const venue = "80f04dd9-09a9-4407-97db-1158b8d30f5d";
  const athlete = "14df1f39-c909-475a-af57-871dcb2b28d7";
  const draft = planDraft("2026-12-19", venue);
  draft.title = "Practice";
  draft.athletes = [{ athlete_id: athlete, duration_minutes: 40, rpe: 0 }];
  const time = toSessionAt(draft, "Asia/Colombo");
  expect(time).toBe("2026-12-19T10:30:00.000Z");
  expect(buildInput(draft, time)?.assignments[0].expected_rpe).toBe(0);
  expect(estimatedLoad(40, 0)).toBe(0);
  expect(estimatedLoad(0, 5)).toBeNull();
  expect(buildInput({ ...draft, rpe: 11 }, time)).toBeNull();
  expect(
    buildInput(
      { ...draft, athletes: [...draft.athletes, ...draft.athletes] },
      time,
    ),
  ).toBeNull();
});
