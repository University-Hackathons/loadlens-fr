import type {
  ReadinessAssessment,
  ReadinessStatus,
} from "@/features/readiness/model";
import type { MetricPoint } from "@/features/analytics/model";

export type CoachTeam = { id: string; name: string };
export type Coverage = { training: number | null; wellness: number | null };
export type RiskAthlete = {
  id: string;
  name: string;
  status: ReadinessStatus;
  readiness: ReadinessAssessment | null;
  reasons: string[];
  coverage: Coverage;
  checkIn: "shared" | "missing_or_private";
};
export type RiskAlert = {
  id: string;
  day: string;
  athleteId: string;
  name: string;
  status: ReadinessStatus;
  reason: string;
  acknowledged: boolean;
};
export type RiskCounts = Record<ReadinessStatus, number>;
export type CoachDashboardData = {
  unacknowledgedFlags: number;
  missingCheckIns: number;
  missingTraining: number;
  team: CoachTeam;
  squadSize: number;
  counts: RiskCounts;
  athletes: RiskAthlete[];
  alerts: RiskAlert[];
  coverage: Coverage;
};
export type CoachingAction = {
  id: string;
  kind: "adjustment" | "follow_up";
  note: string;
  followUpDate: string | null;
  recordedAt: string;
};
export type AthleteReviewData = {
  team: CoachTeam;
  athlete: RiskAthlete;
  alerts: RiskAlert[];
  actions: CoachingAction[];
  trends: {
    date: string;
    load: MetricPoint;
    acute: MetricPoint;
    chronic: MetricPoint;
    wellness: MetricPoint;
  }[];
};
export type ReviewScope = { teamId: string; athleteId: string };
export type CoachingInput = {
  kind: "adjustment" | "follow_up";
  note: string;
  followUpDate: string | null;
};

export const severity: Readonly<Record<ReadinessStatus, number>> = {
  red: 0,
  amber: 1,
  insufficient_data: 2,
  green: 3,
};
export const orderedStatuses = [
  "red",
  "amber",
  "insufficient_data",
  "green",
] as const;

export function prioritize(alerts: readonly RiskAlert[]) {
  return [...alerts].sort(
    (a, b) =>
      severity[a.status] - severity[b.status] ||
      Number(a.acknowledged) - Number(b.acknowledged),
  );
}
