import { z } from "zod";

export const metrics = [
  "sleep_quality",
  "muscle_soreness",
  "fatigue",
  "stress",
  "mood",
] as const;
export type Metric = (typeof metrics)[number];
export const score = z.number().int().min(1).max(5);
export const ratings = z.object({
  sleep_quality: score,
  muscle_soreness: score,
  fatigue: score,
  stress: score,
  mood: score,
});
export const note = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => !value.includes("\0"));
const radioScore = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^[1-5]$/)
      .transform(Number),
  ])
  .pipe(score);
export const formSchema = z.object({
  sleep_quality: radioScore,
  muscle_soreness: radioScore,
  fatigue: radioScore,
  stress: radioScore,
  mood: radioScore,
  notes: note,
});
export type FormInput = z.input<typeof formSchema>;
export type FormValues = z.infer<typeof formSchema>;

export const entry = ratings.extend({
  id: z.uuid(),
  version: z.number().int().positive(),
  wellness_date: z.iso.date(),
  notes: note.nullable(),
});
export type Entry = z.infer<typeof entry>;
export const todayResult = z.object({
  wellness_date: z.iso.date(),
  record: entry.nullable(),
});

export function shiftDate(date: string, days: number) {
  return new Date(Date.parse(date + "T00:00:00Z") + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function calendarDays(end: string, days: number, entries: Entry[]) {
  const byDay = new Map(entries.map((entry) => [entry.wellness_date, entry]));
  return Array.from({ length: days }, (_, index) => {
    const date = shiftDate(end, index - days + 1);
    return { date, entry: byDay.get(date) };
  });
}
