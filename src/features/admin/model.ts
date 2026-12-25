import { z } from "zod";

export const sectionNames = [
  "users",
  "coaches",
  "institutions",
  "teams",
  "limits",
  "audit",
  "privacy",
] as const;
export type Section = "overview" | (typeof sectionNames)[number];

const count = z.number().int().nonnegative();
const instant = z.iso.datetime({ offset: true });
export const accountStates = [
  "active",
  "pending_coach",
  "pending_guardian",
  "disabled",
] as const;
export const roles = ["athlete", "coach", "admin"] as const;
export const account = z.object({
  id: z.uuid(),
  display_name: z.string(),
  role: z.enum(roles),
  status: z.enum(accountStates),
  deletion_requested_at: instant.nullable(),
  reviewed_at: instant.nullable(),
  consents: z.array(z.enum(["self", "assent", "guardian"])),
});
export const institution = z.object({
  id: z.uuid(),
  name: z.string(),
  archived: z.boolean(),
});
export const team = z.object({
  id: z.uuid(),
  name: z.string(),
  owner_id: z.uuid(),
  owner_name: z.string(),
  institution_name: z.string().nullable(),
  athlete_limit: count,
  archived_at: instant.nullable(),
  institution_id: z.uuid().nullable(),
  members: count,
});
export const audit = z.object({
  id: z.uuid(),
  actor_id: z.uuid().nullable(),
  action: z.string(),
  target_id: z.uuid().nullable(),
  recorded_at: instant,
});
const cap = z.number().int().min(1).max(10000000);
export const limits = z.object({
  accounts: cap.nullable(),
  teams_per_coach: cap.nullable(),
});
export const overview = z
  .object({
    users: count,
    active_accounts: count,
    pending_coaches: count,
    deletion_requests: count,
    teams: count,
    sessions_7d: count,
    logging_athletes_7d: count,
  })
  .and(limits);
export type Account = z.infer<typeof account>;
export type Institution = z.infer<typeof institution>;
export type Team = z.infer<typeof team>;
export type Audit = z.infer<typeof audit>;
export type Limits = z.infer<typeof limits>;

export const editName = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .refine((value) => !/[\x00-\x1f\x7f]/.test(value));
export const command = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.enum([
      "approve",
      "reject",
      "suspend",
      "reactivate",
      "review_deletion",
      "archive_institution",
      "archive_team",
    ]),
    target: z.uuid(),
  }),
  z.strictObject({
    action: z.literal("guardian"),
    target: z.uuid(),
    evidence: z.uuid(),
  }),
  z.strictObject({ action: z.literal("create_institution"), name: editName }),
  z.strictObject({
    action: z.literal("rename_institution"),
    target: z.uuid(),
    name: editName,
  }),
  z.strictObject({
    action: z.literal("assign"),
    target: z.uuid(),
    institution_id: z.uuid().nullable(),
  }),
  z.strictObject({
    action: z.literal("team_limit"),
    target: z.uuid(),
    athlete_limit: cap,
  }),
  z.strictObject({ action: z.literal("limits"), ...limits.shape }),
]);
export type Command = z.infer<typeof command>;
export function optionalCapacity(value: string): number | null {
  const clean = value.trim();
  return clean === "" ? null : Number(clean);
}
