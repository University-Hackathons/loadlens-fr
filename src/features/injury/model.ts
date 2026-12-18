export const bodyAreas = [
  "head",
  "neck",
  "shoulder",
  "arm",
  "elbow",
  "wrist",
  "hand",
  "chest",
  "back",
  "abdomen",
  "hip",
  "thigh",
  "knee",
  "lower_leg",
  "ankle",
  "foot",
  "other",
] as const;
export const reportStatuses = [
  "active",
  "monitoring",
  "improving",
  "closed",
] as const;
export type BodyArea = (typeof bodyAreas)[number];
export type ReportStatus = (typeof reportStatuses)[number];
export type ReportDraft = {
  bodyArea: BodyArea | "";
  severity: number | null;
  onset: string;
  description: string;
  consent: boolean;
};
export const followUpActions = [
  "check_in",
  "discuss_adjustment",
  "contact_professional",
] as const;
export type FollowUpAction = (typeof followUpActions)[number];
export type FollowUp = {
  id: string;
  text: string | null;
  action: FollowUpAction;
  recordedAt: string;
};
export type Report = {
  id: string;
  athleteId: string;
  athleteName: string | null;
  teamId: string | null;
  bodyArea: BodyArea;
  severity: number;
  onset: string;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  notes: FollowUp[];
  expiresAt: string | null;
};
export type Guidance = {
  support: string;
  urgent: string;
  support_key: string;
  retention_days?: number | null;
  urgent_key: string;
  sources: string[];
};
export type ReportPage = {
  items: Report[];
  total: number;
  limit: number;
  offset: number;
  guidance: Guidance;
};
export type ReportFilter = ReportStatus | "all";
