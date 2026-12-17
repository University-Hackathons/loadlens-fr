import { z } from "zod";
import type { AnalyticsView, Day, MetricPoint } from "./model";

export const backendMetric = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("ok"),
    value: z.number(),
    reason: z.string().nullable().optional(),
  }),
  z.object({
    status: z.enum(["insufficient_data", "undefined"]),
    value: z.null(),
    reason: z.string().nullable().optional(),
  }),
]);

export function readMetric(metric: z.infer<typeof backendMetric>): MetricPoint {
  if (metric.status === "ok")
    return { value: metric.value, state: "available" };
  if (metric.status === "undefined") return { value: null, state: "undefined" };
  return {
    value: null,
    state: metric.reason === "missing_observation" ? "missing" : "insufficient",
  };
}

const wellnessKeys = [
  "sleep_quality",
  "muscle_soreness",
  "fatigue",
  "stress",
  "mood",
] as const;
const normalized = z.object({
  sleep_quality: z.number().min(0).max(100),
  muscle_soreness: z.number().min(0).max(100),
  fatigue: z.number().min(0).max(100),
  stress: z.number().min(0).max(100),
  mood: z.number().min(0).max(100),
});
const daySchema = z.object({
  day: z.iso.date(),
  daily_load: backendMetric,
  weekly_load: backendMetric,
  acute_ewma: backendMetric,
  chronic_ewma: backendMetric,
  acwr: backendMetric,
  monotony: backendMetric,
  strain: backendMetric,
  wellness: normalized.nullable(),
  wellness_score: backendMetric,
  training_completeness: backendMetric,
  wellness_completeness: backendMetric,
  data_quality: z.object({
    training_state: z.enum(["training", "rest", "missing"]),
    missing_training_days_7d: z.number().int().min(0).max(7),
    missing_wellness_days_7d: z.number().int().min(0).max(7),
    provisional: z.boolean(),
  }),
});

export const MAX_RANGE_DAYS = 366;
export const analyticsSchema = z.object({
  today: z.iso.date(),
  items: z.array(daySchema).min(1).max(MAX_RANGE_DAYS),
});

export function shiftDate(date: string, days: number) {
  return new Date(Date.parse(date + "T00:00:00Z") + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function readAnalytics(
  result: z.infer<typeof analyticsSchema>,
): AnalyticsView {
  const first = result.items[0];
  const last = result.items[result.items.length - 1];
  return {
    start: first.day,
    end: last.day,
    today: result.today,
    maxDays: MAX_RANGE_DAYS,
    days: result.items.map((item) => {
      const wellness: Day["wellness"] = {
        overall: readMetric(item.wellness_score),
      };
      for (const metric of wellnessKeys) {
        const value = item.wellness?.[metric] ?? null;
        wellness[metric] = {
          value,
          state: value === null ? "missing" : "available",
        };
      }
      return {
        date: item.day,
        trainingState: item.data_quality.training_state,
        load: readMetric(item.daily_load),
        acute: readMetric(item.acute_ewma),
        chronic: readMetric(item.chronic_ewma),
        acwr: readMetric(item.acwr),
        wellness,
      };
    }),
    week: {
      start: shiftDate(last.day, -6),
      end: last.day,
      load: readMetric(last.weekly_load),
      monotony: readMetric(last.monotony),
      strain: readMetric(last.strain),
      provisional: last.data_quality.provisional,
    },
    completeness: {
      missingTraining: last.data_quality.missing_training_days_7d,
      missingWellness: last.data_quality.missing_wellness_days_7d,
      percent: readMetric(last.training_completeness),
      wellnessPercent: readMetric(last.wellness_completeness),
    },
    wellnessSeries: ["overall", ...wellnessKeys],
    wellnessMax: 100,
  };
}
