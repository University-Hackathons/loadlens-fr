import { z } from "zod";
import { shiftDate } from "@/features/analytics/schema";

const period = z.enum(["week", "range", "season"]);
export const reportFilters = z
  .object({
    period,
    start: z.iso.date(),
    end: z.iso.date(),
    teamId: z.uuid().optional(),
  })
  .refine(
    ({ period, start, end }) =>
      start >= "0002-01-01" &&
      end < "9999-01-01" &&
      (period === "week" || (start <= end && end < shiftDate(start, 366))),
  );
export type Filters = z.infer<typeof reportFilters>;

export function reportPath(raw: Filters, exporting = false) {
  const { period, start, end, teamId } = reportFilters.parse(raw);
  const query = new URLSearchParams({ period, start });
  if (period !== "week") query.set("until", shiftDate(end, 1));
  const scope = teamId ? "teams/" + teamId : "me";
  return `reports/${scope}${exporting ? "/export" : ""}?${query}`;
}

const count = z.number().int().nonnegative();
const rate = z.object({
  completed: count,
  expected: count,
  percent: z.number().min(0).max(100).nullable(),
});
export const compliance = z.object({
  sessions: rate,
  check_ins: rate,
  combined: rate,
});
const readiness = z.object({
  GREEN: count,
  AMBER: count,
  RED: count,
  INSUFFICIENT_DATA: count,
});
export const reportSchema = z.object({
  window: z.object({ start: z.iso.date(), until: z.iso.date(), period }),
  team_id: z.uuid().nullable(),
  athletes: count,
  sessions: count,
  total_load: z.number().nonnegative().nullable(),
  mean_wellness: z.number().min(0).max(100).nullable(),
  compliance,
  readiness,
  rule_mode: z.string(),
  rule_version: z.string().nullable(),
  days: z.array(
    z.object({
      day: z.iso.date(),
      sessions: count,
      total_load: z.number().nonnegative().nullable(),
      wellness_samples: count,
      mean_wellness: z.number().min(0).max(100).nullable(),
      readiness,
    }),
  ),
  coaching: z
    .object({
      acknowledgements: count,
      reviews: count,
      adjustments: count,
      active_by_week: z.record(z.iso.date(), z.boolean()),
      red_alerts_followed_by_adjustment: rate,
    })
    .nullable(),
  heat_history: z
    .array(
      z.object({
        assessed_at: z.iso.datetime({ offset: true }),
        venue_id: z.uuid(),
        recommendation: z.enum(["GO", "CAUTION", "STOP", "UNKNOWN"]),
        heat_index_c: z.number().nullable(),
      }),
    )
    .nullable(),
  athlete_compliance: z
    .array(
      z.object({ athlete_id: z.uuid(), display_name: z.string(), compliance }),
    )
    .nullable()
    .optional(),
  reported_injury_events: count.optional(),
  training_days_lost: count.nullable().optional(),
  pilot_usability: z.null().optional(),
  sus_score: z.number().min(0).max(100).nullable().optional(),
  limitations: z.array(z.string()),
});
export type Report = z.infer<typeof reportSchema>;
