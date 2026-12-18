import { z } from "zod";
import {
  bodyAreas,
  reportStatuses,
  followUpActions,
  type Report,
  type ReportPage,
} from "./model";

const id = z.uuid();
const date = z.iso.date();
const timestamp = z.iso.datetime({ offset: true });
const bodyArea = z.enum(bodyAreas);
const severity = z.number().int().min(0).max(10);
const status = z.enum(reportStatuses);
const description = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => !value.includes("\0"));
export const reportInput = z.object({
  bodyArea,
  severity,
  onset: date,
  description,
  consent: z.literal(true),
});
export type ReportInput = z.infer<typeof reportInput>;
export const updateInput = z.object({ status, severity });
export type UpdateInput = z.infer<typeof updateInput>;
export const followupInput = z.object({
  action: z.enum(followUpActions),
  note: z
    .string()
    .trim()
    .max(500)
    .refine((value) => !value.includes("\0")),
});
export type FollowupInput = z.infer<typeof followupInput>;

export const guidanceSchema = z.object({
  support: z.string(),
  urgent: z.string(),
  support_key: z.string(),
  retention_days: z.number().int().positive().nullable().optional(),
  urgent_key: z.string(),
  sources: z.url().array(),
});
const summary = z.object({
  id,
  athlete_id: id,
  team_id: id.nullable(),
  report_date: date,
  onset_date: date,
  body_area: bodyArea,
  pain_severity: severity,
  status,
  shared_at: timestamp.nullable(),
  acknowledged: z.boolean(),
  created_at: timestamp,
  updated_at: timestamp,
  expires_at: timestamp,
});
const update = z.object({
  id,
  kind: z.enum([
    "created",
    "updated",
    "shared",
    "revoked",
    "closed",
    "acknowledged",
    "follow_up",
  ]),
  pain_severity: severity.nullable(),
  action: z.enum(followUpActions).nullable(),
  note: z.string().nullable().optional(),
  created_at: timestamp,
});
export const detailSchema = summary.extend({
  description: z.string().nullable(),
  updates: update.array(),
  guidance: guidanceSchema,
});
export const historySchema = z.object({
  items: summary.array(),
  total: z.number().int().nonnegative(),
  offset: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  guidance: guidanceSchema,
});

type ApiReport = z.infer<typeof summary> | z.infer<typeof detailSchema>;
export function readReport(row: ApiReport): Report {
  const updates = "updates" in row ? row.updates : [];
  return {
    id: row.id,
    athleteId: row.athlete_id,
    athleteName: null,
    teamId: row.shared_at ? row.team_id : null,
    bodyArea: row.body_area,
    severity: row.pain_severity,
    onset: row.onset_date,
    description: "description" in row ? row.description : null,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    acknowledged: row.acknowledged,
    acknowledgedAt: row.acknowledged
      ? (updates.findLast((item) => item.kind === "acknowledged")?.created_at ??
        null)
      : null,
    expiresAt: row.expires_at,
    notes: updates.flatMap((item) =>
      item.kind === "follow_up" && item.action
        ? [
            {
              id: item.id,
              action: item.action,
              text: item.note ?? null,
              recordedAt: item.created_at,
            },
          ]
        : [],
    ),
  };
}
export function readHistory(value: z.infer<typeof historySchema>): ReportPage {
  return { ...value, items: value.items.map(readReport) };
}
