import { shiftDate } from "@/features/analytics/schema";
import { sessionTime, venueInstant } from "@/features/heat/model";
import type { Activity } from "@/features/training-log/schema";
import type { MetricPoint } from "@/features/analytics/model";
import type { ApiAssessment } from "@/features/readiness/schema";

export type CalendarMode = "week" | "month";
export type PlanStatus = "draft" | "scheduled" | "completed" | "cancelled";
export type Assignment = {
  athlete_id: string;
  duration_minutes: number | null;
  rpe: number | null;
};
export type PlanDraft = {
  title: string;
  venue_id: string;
  date: string;
  time: string;
  duration_minutes: number;
  rpe: number;
  activity: Activity;
  athletes: Assignment[];
};
export type PlanRecord = {
  id: string;
  team_id: string;
  title: string;
  venue_id: string | null;
  timezone: string;
  session_at: string;
  duration_minutes: number;
  rpe: number;
  activity: Activity;
  status: PlanStatus;
  athletes: Assignment[];
};
export type MetricKey = "daily" | "weekly" | "acute" | "chronic" | "acwr";
export type AthleteProjection = {
  athleteId: string;
  estimatedLoad: number;
  currentDay: string;
  projectedDay: string;
  otherScheduled: number;
  restConflict: boolean;
  readiness: ApiAssessment | null;
  metrics: { key: MetricKey; current: MetricPoint; projected: MetricPoint }[];
};
export type Projection = { athletes: AthleteProjection[] };

export const calendarZone = "Asia/Colombo";

export function calendarRange(date: string, mode: CalendarMode) {
  const startMonth = date.slice(0, 7) + "-01";
  const base = mode === "month" ? startMonth : date;
  const day = new Date(base + "T00:00:00Z").getUTCDay();
  const start = shiftDate(base, -((day + 6) % 7));
  const next = new Date(startMonth + "T00:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  const nextMonth = next.toISOString().slice(0, 10);
  const count =
    mode === "week"
      ? 7
      : Math.ceil((Date.parse(nextMonth) - Date.parse(start)) / 604800000) * 7;
  return {
    start,
    until: shiftDate(start, count),
    days: Array.from({ length: count }, (_, i) => shiftDate(start, i)),
  };
}

export function movePeriod(date: string, mode: CalendarMode, step: number) {
  if (mode === "week") return shiftDate(date, step * 7);
  const first = new Date(date.slice(0, 7) + "-01T00:00:00Z");
  first.setUTCMonth(first.getUTCMonth() + step);
  return first.toISOString().slice(0, 10);
}

export function planDraft(
  date: string,
  venueId: string,
  plan?: PlanRecord,
  venueZone = calendarZone,
): PlanDraft {
  const time = plan
    ? sessionTime(venueZone, new Date(plan.session_at))
    : { date, time: "16:00" };
  return {
    title: plan?.title ?? "",
    venue_id: plan ? (plan.venue_id ?? "") : venueId,
    ...time,
    duration_minutes: plan?.duration_minutes ?? 60,
    rpe: plan?.rpe ?? 5,
    activity: plan?.activity ?? "practice",
    athletes: plan?.athletes ?? [],
  };
}

export function toSessionAt(draft: PlanDraft, timezone: string) {
  return venueInstant({ date: draft.date, time: draft.time }, timezone);
}

export function validLoad(duration: number, rpe: number) {
  return (
    Number.isInteger(duration) &&
    duration >= 1 &&
    duration <= 720 &&
    Number.isInteger(rpe) &&
    rpe >= 0 &&
    rpe <= 10
  );
}

export function estimatedLoad(duration: number, rpe: number) {
  return validLoad(duration, rpe) ? duration * rpe : null;
}
