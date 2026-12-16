import { z } from "zod";

export const language = z.enum(["en", "si", "ta"]);
const name = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine(
    (value) =>
      !Array.from(value).some(
        (c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127,
      ),
  );
const email = z.email().max(254);
const password = z.string().min(8).max(128);
const code = z.string().regex(/^\d{6,10}$/);
const choice = z.enum(["athlete", "coach"]);
const preferences = { display_name: name, language };
export const forms = {
  login: z.object({ email, password: z.string().min(1).max(256) }),
  register: z
    .object({
      email,
      password,
      firstName: name,
      lastName: name,
      language,
      choice,
    })
    .refine((d) => (d.firstName + " " + d.lastName).length <= 80),
  verify: z.object({ email, code }),
  resend: z.object({ email }),
  forgot: z.object({ email }),
  reset: z.object({ email, code, password }),
  onboarding: z
    .object({
      ...preferences,
      choice,
      age_band: z.enum(["under_18", "18_plus"]),
      consent: z.literal(true),
    })
    .refine((d) => d.choice === "athlete" || d.age_band === "18_plus"),
  settings: z.object(preferences),
};
export type Mode = keyof typeof forms;

// FastAPI components.schemas.ProfileView
export const profileSchema = z.object({
  id: z.uuid(),
  display_name: name,
  language,
  timezone: z.string(),
  role: z.enum(["athlete", "coach", "admin"]),
  status: z.enum(["active", "pending_coach", "pending_guardian"]),
  minor: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;
export function destination(p: Profile) {
  return p.status === "active" ? "/" + p.role : "/pending";
}
