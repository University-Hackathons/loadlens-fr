import { z } from "zod";
import type { Role } from "@/lib/navigation";

export const notificationKinds = [
  "wellness_reminder",
  "training_reminder",
  "session_update",
  "weekly_summary",
  "red_flag",
  "pain_report",
] as const;
export const kindSchema = z.enum(notificationKinds);
export type NotificationKind = z.infer<typeof kindSchema>;
export const noticeSchema = z.object({
  id: z.uuid(),
  kind: kindSchema,
  message: z
    .object({
      key: z.string(),
      language: z.enum(["en", "si", "ta"]),
      parameters: z.record(z.string(), z.union([z.number(), z.string()])),
      text: z.string(),
    })
    .optional(),
  team_id: z.uuid().nullable(),
  plan_id: z.uuid().nullable(),
  local_day: z.string().nullable(),
  session_count: z.number().int().nonnegative().nullable(),
  created_at: z.iso.datetime({ offset: true }),
  read_at: z.iso.datetime({ offset: true }).nullable(),
});
export const inboxSchema = z.object({
  items: z.array(noticeSchema),
  unread_count: z.number().int().nonnegative(),
  has_more: z.boolean(),
  total: z.number().int().nonnegative(),
  offset: z.number().int(),
  limit: z.number().int(),
});
export const preferencesSchema = z.object({
  enabled: z.boolean(),
  push_enabled: z.boolean(),
  muted: z.array(kindSchema).max(6),
  wellness_hour: z.number().int().min(0).max(23),
});
export const deviceSchema = z.object({
  id: z.uuid(),
  created_at: z.iso.datetime({ offset: true }),
  current: z.boolean(),
});
export type Notice = z.infer<typeof noticeSchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type Device = z.infer<typeof deviceSchema>;
export type PushState =
  | "unsupported"
  | "unconfigured"
  | "default"
  | "denied"
  | "granted"
  | "checking";

export function noticeHref(notice: Notice, role: Role): string | null {
  if (role === "athlete") {
    switch (notice.kind) {
      case "wellness_reminder":
        return "/athlete/recovery";
      case "training_reminder":
        return "/athlete/training";
      case "session_update":
        return "/athlete";
    }
  }
  if (
    role === "coach" &&
    notice.team_id &&
    z.uuid().safeParse(notice.team_id).success
  ) {
    const query = "?team=" + encodeURIComponent(notice.team_id);
    if (notice.kind === "pain_report") return "/coach/injuries" + query;
    if (notice.kind === "weekly_summary" || notice.kind === "red_flag")
      return "/coach" + query;
    if (notice.kind === "session_update") return "/coach/sessions" + query;
  }
  return null;
}
