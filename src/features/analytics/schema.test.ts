import { expect, it } from "vitest";
import {
  analyticsSchema,
  backendMetric,
  readAnalytics,
  readMetric,
} from "./schema";

it.each([
  [
    { status: "ok", value: 0 },
    { state: "available", value: 0 },
  ],
  [
    { status: "ok", value: 142 },
    { state: "available", value: 142 },
  ],
  [
    { status: "insufficient_data", value: null, reason: "missing_observation" },
    { state: "missing", value: null },
  ],
  [
    { status: "insufficient_data", value: null, reason: "incomplete_window" },
    { state: "insufficient", value: null },
  ],
  [
    { status: "undefined", value: null, reason: "zero_divisor" },
    { state: "undefined", value: null },
  ],
])("preserves value and availability for %j", (input, display) => {
  expect(readMetric(backendMetric.parse(input))).toEqual(display);
});

it("rejects inconsistent or non-finite API metrics", () => {
  for (const value of [
    { status: "ok", value: null },
    { status: "ok", value: Infinity },
    { status: "undefined", value: 0 },
    { status: "unknown", value: 0 },
    { status: "insufficient_data", value: 0 },
  ])
    expect(backendMetric.safeParse(value).success).toBe(false);
});

it("uses the API's summary, EWMA and normalized wellness values verbatim", () => {
  const ok = (value: number) => ({ status: "ok", value });
  const missing = {
    status: "insufficient_data",
    value: null,
    reason: "missing_observation",
  };
  const base = {
    day: "2026-01-04",
    daily_load: ok(0),
    weekly_load: ok(275),
    acute_ewma: ok(61),
    chronic_ewma: ok(34),
    acwr: ok(1.73),
    monotony: ok(2.31),
    strain: ok(635.25),
    training_completeness: ok(71.43),
    wellness_completeness: ok(28.57),
    wellness_score: ok(70),
    wellness: {
      sleep_quality: 75,
      muscle_soreness: 50,
      fatigue: 25,
      stress: 100,
      mood: 100,
    },
    data_quality: {
      training_state: "rest",
      missing_training_days_7d: 2,
      missing_wellness_days_7d: 5,
      provisional: true,
    },
  };
  const result = readAnalytics(
    analyticsSchema.parse({
      today: "2026-01-04",
      items: [
        {
          ...base,
          day: "2026-01-03",
          daily_load: missing,
          wellness: null,
          wellness_score: missing,
          data_quality: { ...base.data_quality, training_state: "missing" },
        },
        base,
      ],
    }),
  );
  expect(result.week.load.value).toBe(275);
  expect(result.week.strain.value).toBe(635.25);
  expect(result.completeness.percent.value).toBe(71.43);
  expect(result.days[0].load).toEqual({ value: null, state: "missing" });
  expect(result.days[1].load).toEqual({ value: 0, state: "available" });
  expect(result.days[1].acwr.value).toBe(1.73);
  expect(result.days[1].wellness.fatigue?.value).toBe(25);
});
