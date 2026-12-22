import { z } from "zod";

export const activities = [
  "practice",
  "strength",
  "conditioning",
  "competition",
  "recovery",
  "other",
] as const;
export const activity = z.enum(activities);
export type Activity = z.infer<typeof activity>;
export const instant = z.iso.datetime({ offset: true });
export const sessionFields = z.object({
  activity,
  duration_minutes: z.number().int().min(1).max(720),
  rpe: z.number().int().min(0).max(10),
  session_at: instant,
  notes: z.string().trim().max(1000).nullable(),
  planned_session_id: z.uuid().nullable(),
  team_id: z.uuid().nullable().optional(),
});
export const trainingLog = sessionFields.extend({
  id: z.uuid(),
  version: z.number().int().positive(),
  session_load: z.number().int().nonnegative(),
});
export const plan = z.object({
  id: z.uuid(),
  title: z.string(),
  session_at: instant,
  team_id: z.uuid().nullable().optional(),
  duration_minutes: sessionFields.shape.duration_minutes.nullable().optional(),
  expected_rpe: sessionFields.shape.rpe.nullable().optional(),
});
export type TrainingLog = z.infer<typeof trainingLog>;
export type Plan = z.infer<typeof plan>;

export function colomboInput(value: Date) {
  const offset = 330 * 60_000;
  return new Date(value.getTime() + offset).toISOString().slice(0, 16);
}

export function fromColomboInput(value: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
  const date = new Date(value + "+05:30");
  return Number.isFinite(date.getTime()) && colomboInput(date) === value
    ? date.toISOString()
    : null;
}

export const formSchema = z.object({
  activity,
  duration_minutes: sessionFields.shape.duration_minutes,
  rpe: sessionFields.shape.rpe,
  session_at: z.string().refine((value) => {
    const iso = fromColomboInput(value);
    return iso !== null && Date.parse(iso) <= Date.now();
  }),
  notes: z.string().trim().max(1000),
  planned_session_id: z.union([z.uuid(), z.literal("")]),
});
export type FormValues = z.infer<typeof formSchema>;
export const historyFilters = z.object({
  activity: activity.optional(),
  from: instant.optional(),
  until: instant.optional(),
  offset: z.number().int().min(0).max(100000),
});
export type HistoryFilters = z.infer<typeof historyFilters>;
