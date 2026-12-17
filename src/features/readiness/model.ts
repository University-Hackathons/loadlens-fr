export type ReadinessStatus = "green" | "amber" | "red" | "insufficient_data";
export type RuleMaturity =
  "demonstration" | "unvalidated" | "reviewed" | "unavailable" | "unknown";

export type ReadinessIndicator = {
  id: string;
  title: string;
  description?: string;
  detail?: string;
  valueLabel?: string;
  ruleMaturity?: RuleMaturity;
  value?: number | null;
};
export type ReadinessCoverage = {
  label: string;
  percent: number | null;
  detail?: string;
};
export type ReadinessAssessment = {
  day: string;
  status: ReadinessStatus;
  assessedAt: string | null;
  historical?: boolean;
  validUntil?: string | null;
  metrics?: ReadinessIndicator[];
  timezone?: string;
  ruleVersion?: string;
  maturity: RuleMaturity;
  explanation?: string;
  suggestions: string[];
  indicators: ReadinessIndicator[];
  completeness: ReadinessCoverage[];
  missingInputs: string[];
  contextNote?: string;
};
