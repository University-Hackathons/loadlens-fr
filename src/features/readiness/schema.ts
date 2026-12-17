import { z } from "zod";
import { backendMetric } from "@/features/analytics/schema";

const inputValue = z.union([z.number(), z.string(), z.boolean()]);
const explanation = z.object({
  key: z.string(),
  parameters: z.record(z.string(), inputValue),
});
const percentage = z.number().min(0).max(100);
const timestamp = z.iso.datetime({ offset: true });
export const assessmentSchema = z.object({
  day: z.iso.date(),
  timezone: z.string().optional(),
  status: z.enum(["GREEN", "AMBER", "RED", "INSUFFICIENT_DATA"]),
  assessed_at: timestamp.nullable(),
  valid_until: timestamp.nullable(),
  historical: z.boolean(),
  rule_version: z.string(),
  rule_mode: z.enum(["demonstration", "reviewed", "unavailable"]),
  triggered_indicators: explanation
    .extend({
      indicator: z.string(),
      value: z.union([z.number(), z.boolean()]),
      threshold: z.union([z.number(), z.boolean()]),
    })
    .array(),
  metrics: z.object({
    acwr: backendMetric,
    workload_change_pct: backendMetric,
    monotony: backendMetric,
    strain: backendMetric,
    wellness_drop: backendMetric,
    active_pain: z.boolean().nullable(),
    heat_flag: z.boolean().nullable(),
  }),
  explanation,
  suggested_actions: z.string().array(),
  data_completeness: z.object({
    training_days: z.number().int().nonnegative(),
    training_required: z.number().int().positive(),
    training_percent: percentage,
    wellness_days: z.number().int().nonnegative(),
    wellness_required: z.number().int().positive().nullable(),
    wellness_percent: percentage,
    today_wellness: z.boolean(),
  }),
  limitations: z.string().array(),
});
export const historySchema = z.object({
  today: z.iso.date(),
  items: assessmentSchema.array(),
});
export type ApiAssessment = z.infer<typeof assessmentSchema>;
