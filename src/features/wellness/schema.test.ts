import { expect, it } from "vitest";
import { calendarDays, formSchema, todayResult } from "./schema";

const answers = {
  sleep_quality: 4,
  muscle_soreness: 1,
  fatigue: 3,
  stress: 2,
  mood: 5,
  notes: "",
};

it("requires all five ranks and validates optional notes", () => {
  expect(formSchema.parse({ ...answers, sleep_quality: "4" })).toEqual(answers);
  for (const update of [
    { mood: undefined },
    { stress: 0 },
    { fatigue: 6 },
    { sleep_quality: 2.5 },
    { notes: "x".repeat(1001) },
  ]) {
    expect(formSchema.safeParse({ ...answers, ...update }).success).toBe(false);
  }
});

it("preserves missing days and resolves month boundaries without timezone drift", () => {
  const record = {
    ...answers,
    id: "db8d6056-558c-41f9-85ad-e7a7ebf3f9f2",
    version: 2,
    wellness_date: "2025-03-01",
  };
  expect(
    todayResult.parse({ wellness_date: "2025-03-01", record: null }).record,
  ).toBeNull();
  expect(calendarDays("2025-03-01", 2, [record])).toEqual([
    { date: "2025-02-28", entry: undefined },
    { date: "2025-03-01", entry: record },
  ]);
});
