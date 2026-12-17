import type { Metric as WellnessMetric } from "@/features/wellness/schema";

export type MetricState =
  "available" | "missing" | "insufficient" | "undefined";
export type MetricPoint = { value: number | null; state: MetricState };
export type WellnessSeries = WellnessMetric | "overall";
export type Day = {
  date: string;
  trainingState: "training" | "rest" | "missing";
  load: MetricPoint;
  acute: MetricPoint;
  chronic: MetricPoint;
  acwr: MetricPoint;
  wellness: Partial<Record<WellnessSeries, MetricPoint>>;
};

export type AnalyticsView = {
  start: string;
  end: string;
  today: string;
  maxDays: number;
  days: Day[];
  week: {
    start: string;
    end: string;
    load: MetricPoint;
    monotony: MetricPoint;
    strain: MetricPoint;
    provisional: boolean;
  };
  completeness: {
    missingTraining: number;
    missingWellness: number;
    percent: MetricPoint;
    wellnessPercent: MetricPoint;
  };
  wellnessSeries: WellnessSeries[];
  wellnessMax: 5 | 100;
};
