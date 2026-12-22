import { z } from "zod";
import { activity, instant } from "@/features/training-log/schema";
import { ratings } from "@/features/wellness/schema";

export const trainingPayload = z
  .object({
    activity,
    session_at: instant,
    duration_minutes: z.number().int().min(1).max(720),
    rpe: z.number().int().min(0).max(10),
  })
  .strict();
export const wellnessPayload = ratings
  .extend({ wellness_date: z.iso.date() })
  .strict();
export type TrainingPayload = z.infer<typeof trainingPayload>;
export type WellnessPayload = z.infer<typeof wellnessPayload>;
export type Draft =
  | { kind: "training"; payload: TrainingPayload }
  | { kind: "wellness"; payload: WellnessPayload };
export type QueueStatus =
  "pending" | "syncing" | "synced" | "failed" | "conflict";
export type Account = {
  key: "active";
  accountId: string;
  timezone: string;
  verifiedAt: number;
};
export type QueueRecord = {
  id: string;
  accountId: string;
  kind: Draft["kind"];
  payload?: TrainingPayload | WellnessPayload;
  status: QueueStatus;
  createdAt: number;
  updatedAt: number;
  leaseUntil?: number;
  lease?: string;
  retryAt?: number;
  attempts?: number;
  baseVersion?: number;
  recordId?: string;
  conflictVersion?: number;
  conflictRecordId?: string;
  reason?: string;
};
export const accountSchema = z.object({
  accountId: z.uuid(),
  timezone: z.string(),
});
export function localDate(timezone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export const syncResult = z.object({
  index: z.number().int(),
  idempotency_id: z.uuid().nullable(),
  status: z.enum(["success", "duplicate", "validation_failure", "conflict"]),
  reason: z.string().nullable(),
  record_id: z.uuid().nullable(),
  version: z.number().int().positive().nullable(),
  processed_at: z.iso.datetime({ offset: true }).nullable(),
});
export const syncResponse = z.object({
  server_timestamp: z.iso.datetime({ offset: true }),
  results: z.array(syncResult).length(1),
});
export const conflictSnapshot = z.object({
  ...wellnessPayload.shape,
  id: z.uuid(),
  version: z.number().int().positive(),
});
export type ConflictSnapshot = z.infer<typeof conflictSnapshot>;
