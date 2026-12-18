import { z } from "zod";
import { backendMetric, readMetric } from "@/features/analytics/schema";
import { assessmentSchema } from "@/features/readiness/schema";
import {
  activity,
  instant,
  sessionFields,
} from "@/features/training-log/schema";
import type { PlanDraft, PlanRecord, Projection, MetricKey } from "./model";

const id = z.uuid();
const minutes = sessionFields.shape.duration_minutes;
const effort = sessionFields.shape.rpe;
const assignment = z.object({
  athlete_id: id,
  duration_minutes: minutes.nullable(),
  expected_rpe: effort.nullable(),
});
const assigned = assignment.extend({
  effective_duration_minutes: minutes,
  effective_rpe: effort,
  estimated_load: z.number().int().nonnegative(),
});
const title = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .refine((value) => !/[\x00-\x1f\x7f]/.test(value));
export const planInput = z.object({
  venue_id: id,
  title,
  activity,
  session_at: instant,
  duration_minutes: minutes,
  expected_rpe: effort,
  assignments: assignment
    .array()
    .max(10000)
    .refine(
      (items) =>
        new Set(items.map((item) => item.athlete_id)).size === items.length,
    ),
});
export type PlannerInput = z.infer<typeof planInput>;
const zone = z.string().refine((value) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
});
export const sessionSchema = planInput
  .omit({ venue_id: true, assignments: true })
  .extend({
    id,
    team_id: id,
    venue_id: id.nullable(),
    timezone: zone,
    status: z.enum(["draft", "scheduled", "completed", "cancelled"]),
    estimated_load: z.number().int().nonnegative(),
    assignments: assigned.array(),
  });
export const calendarSchema = z.object({
  start: z.iso.date(),
  until: z.iso.date(),
  items: sessionSchema.array(),
});

const metricNames = {
  daily: "daily_load",
  weekly: "weekly_load",
  acute: "acute_ewma",
  chronic: "chronic_ewma",
  acwr: "acwr",
} as const satisfies Record<MetricKey, string>;
const analytics = z.object({
  day: z.iso.date(),
  daily_load: backendMetric,
  weekly_load: backendMetric,
  acute_ewma: backendMetric,
  chronic_ewma: backendMetric,
  acwr: backendMetric,
});
export const projectionSchema = z.object({
  hypothetical: z.literal(true),
  estimated_load: z.number().int().nonnegative(),
  athletes: z
    .object({
      assignment: assigned,
      current: analytics,
      projected: analytics,
      readiness: assessmentSchema,
      other_scheduled_load: z.number().int().nonnegative(),
      rest_conflict: z.boolean(),
    })
    .array(),
});

export function buildInput(
  draft: PlanDraft,
  time: string | null,
): PlannerInput | null {
  const result = planInput.safeParse({
    venue_id: draft.venue_id,
    title: draft.title,
    activity: draft.activity,
    session_at: time,
    duration_minutes: draft.duration_minutes,
    expected_rpe: draft.rpe,
    assignments: draft.athletes.map((item) => ({
      athlete_id: item.athlete_id,
      duration_minutes: item.duration_minutes,
      expected_rpe: item.rpe,
    })),
  });
  return result.success ? result.data : null;
}

export function readSession(row: z.infer<typeof sessionSchema>): PlanRecord {
  return {
    id: row.id,
    team_id: row.team_id,
    title: row.title,
    venue_id: row.venue_id,
    timezone: row.timezone,
    session_at: row.session_at,
    duration_minutes: row.duration_minutes,
    rpe: row.expected_rpe,
    activity: row.activity,
    status: row.status,
    athletes: row.assignments.map((item) => ({
      athlete_id: item.athlete_id,
      duration_minutes: item.duration_minutes,
      rpe: item.expected_rpe,
    })),
  };
}

export function readProjection(
  data: z.infer<typeof projectionSchema>,
): Projection {
  return {
    athletes: data.athletes.map((item) => ({
      athleteId: item.assignment.athlete_id,
      estimatedLoad: item.assignment.estimated_load,
      readiness: item.readiness,
      currentDay: item.current.day,
      projectedDay: item.projected.day,
      otherScheduled: item.other_scheduled_load,
      restConflict: item.rest_conflict,
      metrics: (Object.keys(metricNames) as MetricKey[]).map((key) => ({
        key,
        current: readMetric(item.current[metricNames[key]]),
        projected: readMetric(item.projected[metricNames[key]]),
      })),
    })),
  };
}
