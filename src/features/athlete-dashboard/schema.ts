import { z } from "zod";
import { backendMetric, readMetric } from "@/features/analytics/schema";
import { assessmentSchema } from "@/features/readiness/schema";
import { plan, sessionFields } from "@/features/training-log/schema";
import type { DashboardData } from "./model";

export const sessionPreview = sessionFields
  .pick({
    activity: true,
    session_at: true,
    duration_minutes: true,
    rpe: true,
  })
  .extend({
    id: z.uuid(),
    team_id: z.uuid().nullable(),
    session_load: z.number().int().nonnegative(),
  });

const timeZone = z.string().refine((value) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
});
const trendPoint = z.object({
  day: z.iso.date(),
  acute_ewma: backendMetric,
  chronic_ewma: backendMetric,
  wellness_score: backendMetric,
});
export const dashboardSchema = z.object({
  profile: z.object({
    id: z.uuid(),
    display_name: z.string(),
    role: z.literal("athlete"),
    timezone: timeZone,
  }),
  memberships: z
    .object({
      team_id: z.uuid(),
      name: z.string(),
      status: z.literal("active"),
    })
    .array(),
  readiness: assessmentSchema.nullable(),
  wellness_today: z
    .object({ wellness_date: z.iso.date(), completed: z.boolean() })
    .nullable(),
  recent_training_logs: sessionPreview.array(),
  upcoming_sessions: plan.array().nullable(),
  weekly_training_load: backendMetric,
  trends: trendPoint.array(),
  analytics: z.object({
    day: z.iso.date(),
    data_quality: z.object({ provisional: z.boolean() }),
  }),
  logging_completeness: z.object({ training: backendMetric }),
  unread_notification_count: z.object({
    status: z.literal("available"),
    value: z.number().int().nonnegative(),
  }),
});

export function readDashboard(
  data: z.infer<typeof dashboardSchema>,
): DashboardData {
  return {
    today: data.analytics.day,
    timezone: data.profile.timezone,
    readiness: data.readiness,
    wellnessCompleted: data.wellness_today?.completed ?? null,
    weeklyLoad: readMetric(data.weekly_training_load),
    trainingCoverage: readMetric(data.logging_completeness.training),
    provisional: data.analytics.data_quality.provisional,
    trends: data.trends.map((point) => ({
      date: point.day,
      acute: readMetric(point.acute_ewma),
      chronic: readMetric(point.chronic_ewma),
      wellness: readMetric(point.wellness_score),
    })),
    recent: data.recent_training_logs,
    upcoming: data.upcoming_sessions,
    teams: data.memberships.map((team) => ({
      id: team.team_id,
      name: team.name,
    })),
  };
}
