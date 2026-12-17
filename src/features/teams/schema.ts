import { z } from "zod";

const id = z.uuid();
const label = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .refine(
    (s) => ![...s].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127),
  );
export const details = z.object({
  name: label,
  sport: label,
  institution: label,
  description: z
    .string()
    .trim()
    .max(2000)
    .refine((s) => !s.includes("\0")),
});
const zone = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .refine((timeZone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  });
export const locationFields = z.object({
  name: label,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: zone,
});
export const team = details.extend({
  id,
  athlete_limit: z.number().int().positive(),
});
export const teamDetail = team.extend({ coach_name: z.string().nullable() });
export const venue = locationFields.extend({ id });
export const member = z.object({
  athlete_id: id,
  display_name: z.string(),
  status: z.enum(["active", "removed", "left", "archived"]),
  updated_at: z.iso.datetime({ offset: true }),
});
export const code = z.string().regex(/^[\w-]{32}$/);
export const invitation = z.object({
  id,
  team_id: id,
  expires_at: z.iso.datetime({ offset: true }),
  revoked_at: z.string().nullable(),
});
export const secret = invitation.extend({ code, link: z.url() });
export const joinInput = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) =>
      code.safeParse(v).success ||
      (/^https?:\/\/[^/]+\/join#invite=[\w-]{32}$/.test(v) && URL.canParse(v)),
  );
export const command = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("createTeam"), values: details }),
  z.object({ kind: z.literal("editTeam"), id, values: details }),
  z.object({ kind: z.literal("addVenue"), id, values: locationFields }),
  z.object({
    kind: z.literal("editVenue"),
    id,
    venue: id,
    values: locationFields,
  }),
  z.object({ kind: z.literal("removeVenue"), id, venue: id }),
  z.object({ kind: z.literal("removeAthlete"), id, athlete: id }),
  z.object({ kind: z.literal("archiveTeam"), id }),
  z.object({ kind: z.literal("revokeInvite"), id, invitation: id }),
  z.object({ kind: z.literal("leaveTeam"), id }),
  z.object({ kind: z.literal("joinTeam"), value: joinInput }),
]);
export type Team = z.infer<typeof team>;
export type Venue = z.infer<typeof venue>;
export type Member = z.infer<typeof member>;
export type Secret = z.infer<typeof secret>;
export type Command = z.infer<typeof command>;
