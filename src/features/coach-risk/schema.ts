import { z } from "zod";
import { backendMetric, readMetric } from "@/features/analytics/schema";
import { presentAssessment } from "@/features/readiness/adapter";
import { readinessCopy } from "@/features/readiness/copy";
import type { ReadinessStatus } from "@/features/readiness/model";
import { assessmentSchema } from "@/features/readiness/schema";
import type { Locale } from "@/i18n/locale";
import type {
  AthleteReviewData,
  CoachDashboardData,
  RiskAlert,
  RiskAthlete,
} from "./model";

const percentage = z.number().min(0).max(100);
const count = z.number().int().nonnegative();
const team = z.object({ id: z.uuid(), name: z.string() });
export const scopeSchema = z.object({ teamId: z.uuid(), athleteId: z.uuid() });
export const flagInput = z.object({
  flag_id: z.string().regex(/^[a-f0-9]{64}$/),
  day: z.iso.date(),
});
export const actionInput = z.object({
  kind: z.enum(["adjustment", "follow_up"]),
  note: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .refine((note) => !note.includes("\0")),
  follow_up_date: z.iso.date().nullable(),
});

const athlete = z.object({
  athlete_id: z.uuid(),
  display_name: z.string(),
  readiness: assessmentSchema,
  flag_id: flagInput.shape.flag_id.nullable(),
  acknowledged: z.boolean(),
  compliance: z.object({
    check_in: z.enum(["shared", "missing_or_private"]),
  }),
});

export const statuses = {
  green: "GREEN",
  amber: "AMBER",
  red: "RED",
  insufficient_data: "INSUFFICIENT_DATA",
} as const;
const status = z.enum(statuses);
export const rosterInput = z.object({
  offset: count.max(100000),
  limit: z.number().int().min(1).max(100),
  name: z
    .string()
    .trim()
    .max(100)
    .refine((name) => !name.includes("\0"))
    .optional(),
  status: status.optional(),
});
export const rosterSchema = z.object({
  team,
  total: count,
  squad_size: count,
  counts: z.object({
    GREEN: count,
    AMBER: count,
    RED: count,
    INSUFFICIENT_DATA: count,
  }),
  training_percent: percentage.nullable(),
  wellness_percent: percentage.nullable(),
  missing_or_private_check_ins: count,
  missing_or_private_training: count,
  items: athlete.array(),
  unacknowledged_flags: count,
  offset: count,
  limit: z.number().int().positive(),
});
export const actionSchema = z.object({
  id: z.uuid(),
  kind: z.enum(["adjustment", "follow_up", "review", "acknowledge"]),
  note: z.string().nullable(),
  follow_up_date: z.iso.date().nullable(),
  recorded_at: z.iso.datetime({ offset: true }),
});
export const detailSchema = z.object({
  team,
  athlete,
  actions: actionSchema.array(),
  trends: z
    .object({
      day: z.iso.date(),
      daily_load: backendMetric,
      acute_ewma: backendMetric,
      chronic_ewma: backendMetric,
      wellness_score: backendMetric,
    })
    .array(),
});
export type ApiRoster = z.infer<typeof rosterSchema>;
export type RosterInput = z.infer<typeof rosterInput>;

function presentAthlete(
  row: z.infer<typeof athlete>,
  locale: Locale,
): RiskAthlete {
  const readiness = presentAssessment(row.readiness, locale);
  const text = readinessCopy(locale);
  const reasons = readiness.indicators.map((indicator) =>
    indicator.description
      ? indicator.title + " · " + indicator.description
      : indicator.title,
  );
  if (reasons.length === 0)
    reasons.push(readiness.explanation ?? text(readiness.status));
  return {
    id: row.athlete_id,
    name: row.display_name,
    status: readiness.status,
    readiness,
    reasons,
    coverage: {
      training: row.readiness.data_completeness.training_percent,
      wellness: row.readiness.data_completeness.wellness_percent,
    },
    checkIn: row.compliance.check_in,
  };
}

function presentAlert(
  row: z.infer<typeof athlete>,
  view: RiskAthlete,
): RiskAlert[] {
  if (!row.flag_id || (view.status !== "amber" && view.status !== "red"))
    return [];
  return [
    {
      id: row.flag_id,
      day: row.readiness.day,
      athleteId: view.id,
      name: view.name,
      status: view.status,
      reason: view.reasons[0] ?? "",
      acknowledged: row.acknowledged,
    },
  ];
}

export function readRoster(
  data: ApiRoster,
  locale: Locale,
): CoachDashboardData {
  const athletes = data.items.map((row) => presentAthlete(row, locale));
  const counts = data.counts;
  return {
    team: data.team,
    squadSize: data.squad_size,
    athletes,
    counts: {
      green: counts.GREEN,
      amber: counts.AMBER,
      red: counts.RED,
      insufficient_data: counts.INSUFFICIENT_DATA,
    },
    alerts: data.items.flatMap((row, index) =>
      presentAlert(row, athletes[index]),
    ),
    unacknowledgedFlags: data.unacknowledged_flags,
    coverage: {
      training: data.training_percent,
      wellness: data.wellness_percent,
    },
    missingCheckIns: data.missing_or_private_check_ins,
    missingTraining: data.missing_or_private_training,
  };
}

export function readReview(
  data: z.infer<typeof detailSchema>,
  locale: Locale,
): AthleteReviewData {
  const athlete = presentAthlete(data.athlete, locale);
  return {
    team: data.team,
    athlete,
    alerts: presentAlert(data.athlete, athlete),
    actions: data.actions.flatMap((item) =>
      item.note !== null &&
      (item.kind === "adjustment" || item.kind === "follow_up")
        ? [
            {
              id: item.id,
              kind: item.kind,
              note: item.note,
              followUpDate: item.follow_up_date,
              recordedAt: item.recorded_at,
            },
          ]
        : [],
    ),
    trends: data.trends.map((row) => ({
      date: row.day,
      load: readMetric(row.daily_load),
      acute: readMetric(row.acute_ewma),
      chronic: readMetric(row.chronic_ewma),
      wellness: readMetric(row.wellness_score),
    })),
  };
}

export function backendStatus(status: ReadinessStatus | "all") {
  return status === "all" ? undefined : statuses[status];
}
