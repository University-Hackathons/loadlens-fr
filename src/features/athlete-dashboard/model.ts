import type { ApiAssessment } from "@/features/readiness/schema";
import type { MetricPoint } from "@/features/analytics/model";
import type { Activity, Plan } from "@/features/training-log/schema";

export type DashboardTeam = { id: string; name: string };
export type SessionPreview = {
  id: string;
  session_at: string;
  activity: Activity;
  duration_minutes: number;
  rpe: number;
  session_load: number;
  team_id?: string | null;
};
export type DashboardData = {
  today: string;
  timezone: string;
  readiness: ApiAssessment | null;
  wellnessCompleted: boolean | null;
  weeklyLoad: MetricPoint | null;
  trainingCoverage: MetricPoint | null;
  provisional: boolean;
  trends: {
    date: string;
    acute: MetricPoint;
    chronic: MetricPoint;
    wellness: MetricPoint;
  }[];
  recent: SessionPreview[];
  upcoming: Plan[] | null;
  teams: DashboardTeam[];
};
