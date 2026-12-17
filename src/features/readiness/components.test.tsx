import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale";
import {
  DataCompleteness,
  ReadinessBadge,
  ReadinessHistory,
  ReadinessSummary,
} from "./components";
import { presentAssessment } from "./adapter";
import { assessmentSchema } from "./schema";
import type { ReadinessAssessment } from "./model";

function show(element: ReactNode) {
  return render(<LocaleProvider initialLocale="en">{element}</LocaleProvider>);
}

it.each([
  ["green", "Green · No current coaching flags"],
  ["amber", "Amber · Review indicators"],
  ["red", "Red · Priority review"],
  ["insufficient_data", "Insufficient data"],
] as const)("labels %s with text and an icon", (status, label) => {
  show(<ReadinessBadge status={status} />);
  expect(screen.getByText(label).querySelector("svg")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

const missing: ReadinessAssessment = {
  day: "2026-04-01",
  status: "insufficient_data",
  assessedAt: null,
  maturity: "unavailable",
  completeness: [],
  missingInputs: ["Wellness check-in"],
  suggestions: [],
  indicators: [],
};

it("shows missing observations, rule availability and missing timestamps explicitly", () => {
  show(<ReadinessSummary assessment={missing} />);
  for (const label of [
    "Insufficient data",
    "Readiness rules unavailable",
    "Assessment time unavailable",
    "Wellness check-in",
    "No coaching action was provided.",
  ]) {
    expect(screen.getByText(label)).toBeVisible();
  }
  expect(screen.queryByRole("progressbar")).toBeNull();
});

it("distinguishes observed zero percent from unknown coverage", () => {
  show(
    <DataCompleteness
      items={[
        { label: "Training", percent: 0 },
        { label: "Wellness", percent: null },
      ]}
    />,
  );
  expect(screen.getByRole("progressbar", { name: "Training" })).toHaveAttribute(
    "value",
    "0",
  );
  expect(screen.queryByRole("progressbar", { name: "Wellness" })).toBeNull();
  expect(screen.getByText("Unavailable")).toBeVisible();
});

it("labels demonstration rules and opens metric and historical explanations", () => {
  show(
    <ReadinessHistory
      assessments={[
        {
          ...missing,
          status: "red",
          maturity: "demonstration",
          historical: true,
          assessedAt: "2026-04-03T01:00:00Z",
          suggestions: ["Review the planned session."],
          indicators: [
            {
              id: "load",
              title: "Workload",
              description: "Earlier load increased.",
              detail: "Compares two windows.",
            },
          ],
        },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /View assessment/ }));
  expect(screen.getByText("Demonstration rules")).toBeVisible();
  expect(screen.getByText(/Historical assessment reconstructed/)).toBeVisible();
  expect(screen.getByText("Review the planned session.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Explain indicator/ }));
  expect(screen.getByText("Compares two windows.")).toBeVisible();
});

it("renders an empty history without inventing a status", () => {
  show(<ReadinessHistory assessments={[]} />);
  expect(screen.getByText(/No readiness assessments/)).toBeVisible();
  expect(screen.queryByText(/Insufficient data/)).toBeNull();
});

it("maps backend decisions without assigning severity from metric values", () => {
  const metric = {
    status: "insufficient_data",
    value: null,
    reason: "incomplete_window",
  };
  const data = assessmentSchema.parse({
    day: "2026-04-01",
    timezone: "Asia/Colombo",
    status: "AMBER",
    assessed_at: "2026-04-01T01:00:00Z",
    valid_until: null,
    historical: false,
    rule_version: "demo-v1",
    rule_mode: "demonstration",
    triggered_indicators: [
      {
        key: "readiness.indicator.acwr",
        parameters: {},
        indicator: "acwr",
        value: 1.8,
        threshold: 1.4,
      },
    ],
    metrics: {
      acwr: { status: "ok", value: 1.8 },
      workload_change_pct: metric,
      monotony: metric,
      strain: metric,
      wellness_drop: metric,
      active_pain: null,
      heat_flag: null,
    },
    explanation: { key: "readiness.review_indicators", parameters: {} },
    suggested_actions: ["discuss_with_athlete"],
    data_completeness: {
      training_days: 28,
      training_required: 28,
      training_percent: 100,
      wellness_days: 0,
      wellness_required: 5,
      wellness_percent: 0,
      today_wellness: false,
    },
    limitations: [
      "pain_unavailable",
      "heat_unavailable",
      "team_visible_data_only",
    ],
  });
  const view = presentAssessment(data, "en");
  expect(view.status).toBe("amber");
  expect(view.indicators[0]?.description).toContain("1.4");
  expect(view.completeness[1]?.percent).toBe(0);
  expect(view.missingInputs).toEqual([
    "Today’s wellness check-in",
    "Reported pain flag",
    "Heat context flag",
  ]);
  expect(view.contextNote).toMatch(/shared with this team/);
  expect(view.suggestions).toEqual([
    "Discuss the observations with the athlete.",
  ]);
});
