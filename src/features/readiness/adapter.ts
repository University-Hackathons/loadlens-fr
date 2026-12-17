import type { Locale } from "@/i18n/locale";
import { readinessCopy } from "./copy";
import type { ApiAssessment } from "./schema";
import type {
  ReadinessAssessment,
  ReadinessIndicator,
  ReadinessStatus,
} from "./model";

const statusMap = {
  GREEN: "green",
  AMBER: "amber",
  RED: "red",
  INSUFFICIENT_DATA: "insufficient_data",
} satisfies Record<ApiAssessment["status"], ReadinessStatus>;

const metricLabels = {
  acwr: ["acwr", "acwrDetail"],
  workload_change_pct: ["change", "changeDetail"],
  monotony: ["monotony", "monotonyDetail"],
  strain: ["strain", "strainDetail"],
  wellness_drop: ["wellnessDrop", "wellnessDetail"],
  active_pain: ["pain", "contextDetail"],
  heat_flag: ["heat", "contextDetail"],
} as const;

const actionLabels = {
  review_available_observations: "observations",
  check_missing_or_stale_data: "checkInputs",
  discuss_with_athlete: "discuss",
  prioritize_coach_review: "prioritize",
  reconsider_session_plan: "reconsider",
  review_session_plan: "reviewPlan",
  continue_monitoring: "monitor",
  check_in_before_training: "checkIn",
  follow_local_reporting_protocol: "report",
} as const;

export function presentAssessment(
  data: ApiAssessment,
  locale: Locale,
): ReadinessAssessment {
  const text = readinessCopy(locale);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const maturity = data.rule_mode;
  const shown = (v: number | boolean) =>
    typeof v === "number" ? number.format(v) : text(v ? "active" : "inactive");
  const metrics: ReadinessIndicator[] = Object.entries(metricLabels).map(
    ([id, [title, detail]]) => {
      const metric = data.metrics[id as keyof typeof metricLabels];
      const valueLabel =
        typeof metric === "boolean"
          ? shown(metric)
          : metric === null
            ? text("unavailable")
            : metric.status === "ok"
              ? shown(metric.value)
              : text(
                  metric.status === "undefined"
                    ? "undefined"
                    : metric.reason === "missing_observation"
                      ? "missing"
                      : "limitedHistory",
                );
      return { id, title: text(title), detail: text(detail), valueLabel };
    },
  );
  const indicators = data.triggered_indicators.map((indicator) => {
    const id =
      indicator.indicator === "pain"
        ? "active_pain"
        : indicator.indicator === "heat"
          ? "heat_flag"
          : indicator.indicator;
    const match = metrics.find((metric) => metric.id === id);
    const coverage =
      id === "training_days"
        ? "trainingWindow"
        : id === "wellness_days"
          ? "wellnessWindow"
          : id === "today_wellness"
            ? "todayWellness"
            : undefined;
    const threshold =
      typeof indicator.threshold === "number"
        ? " · " +
          text(coverage ? "requirement" : "threshold") +
          " " +
          shown(indicator.threshold)
        : "";
    return {
      id,
      title: match?.title ?? text(coverage ?? "unknownIndicator"),
      description:
        id === "today_wellness"
          ? text("missing")
          : text("observed") + " " + shown(indicator.value) + threshold,
      detail: match?.detail,
      ruleMaturity: maturity,
    };
  });
  const missingInputs = new Set<string>();
  if (!data.data_completeness.today_wellness)
    missingInputs.add(text("todayWellness"));
  for (const key of data.limitations) {
    let id = key.replace(/_(unavailable|stale)$/, "");
    if (id === key) continue;
    if (id === "pain") id = "active_pain";
    if (id === "heat") id = "heat_flag";
    const metric = metrics.find((item) => item.id === id);
    if (metric)
      missingInputs.add(
        metric.title + (key.endsWith("_stale") ? " · " + text("stale") : ""),
      );
  }
  const coverage = data.data_completeness;
  const reason = data.explanation.key;
  return {
    day: data.day,
    status: statusMap[data.status],
    assessedAt: data.assessed_at,
    validUntil: data.valid_until,
    historical: data.historical,
    timezone: data.timezone,
    maturity,
    ruleVersion: data.rule_version,
    explanation:
      reason === "readiness.no_reviewed_rules"
        ? text("unavailableReason")
        : reason === "readiness.ratio_only"
          ? text("ratioOnly")
          : reason === "readiness.combined_priority_review"
            ? text("combined")
            : undefined,
    contextNote: data.limitations.includes("team_visible_data_only")
      ? text("teamScope")
      : undefined,
    suggestions: data.suggested_actions.flatMap((action) => {
      const key = actionLabels[action as keyof typeof actionLabels];
      return key ? [text(key)] : [];
    }),
    indicators,
    metrics,
    completeness: [
      {
        label: text("trainingWindow"),
        percent: coverage.training_percent,
        detail: coverage.training_days + "/" + coverage.training_required,
      },
      {
        label: text("wellnessWindow"),
        percent: coverage.wellness_percent,
        detail:
          coverage.wellness_days +
          "/7" +
          (coverage.wellness_required === null
            ? ""
            : " · " + text("requirement") + " " + coverage.wellness_required),
      },
    ],
    missingInputs: [...missingInputs],
  };
}
