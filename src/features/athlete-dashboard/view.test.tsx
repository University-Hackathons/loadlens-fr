import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocaleProvider } from "@/i18n/locale";
import { AthleteDashboardView } from "./view";
import type { DashboardData } from "./model";
import { dashboardSchema, readDashboard } from "./schema";

const unavailable = { value: null, state: "missing" } as const;
const empty: DashboardData = {
  today: "2026-12-17",
  timezone: "Asia/Colombo",
  readiness: null,
  wellnessCompleted: false,
  weeklyLoad: unavailable,
  trainingCoverage: { value: 0, state: "available" },
  provisional: true,
  trends: [
    {
      date: "2026-12-17",
      acute: unavailable,
      chronic: unavailable,
      wellness: unavailable,
    },
  ],
  recent: [],
  upcoming: [],
  teams: [],
};
function mount(state: Parameters<typeof AthleteDashboardView>[0]["state"]) {
  return render(
    <LocaleProvider initialLocale="en">
      <TooltipProvider>
        <AthleteDashboardView name="Alex" state={state} />
      </TooltipProvider>
    </LocaleProvider>,
  );
}

it("keeps the real quick links available while the dashboard loads", () => {
  mount({ kind: "loading" });
  expect(screen.getByRole("heading", { name: "Hello, Alex" })).toBeVisible();
  expect(screen.getByRole("status", { name: "Loading" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Log training" })).toHaveAttribute(
    "href",
    "/athlete/training#quick-log",
  );
  expect(
    screen.getByRole("link", { name: "Profile settings" }),
  ).toHaveAttribute("href", "/settings");
  expect(screen.queryByText("Weekly training load")).toBeNull();
});

it("shows a retriable dashboard error without fake sections", () => {
  const retry = vi.fn();
  mount({ kind: "error", retry });
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Couldn’t load your dashboard.",
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledOnce();
  expect(screen.queryByText("Upcoming training")).toBeNull();
});

it("distinguishes empty records and missing load from an observed zero", () => {
  mount({ kind: "ready", data: empty });
  for (const message of [
    "No assessment is available.",
    "Not completed today",
    "You haven’t joined a team yet.",
    "No upcoming sessions are assigned.",
    "Your logged sessions will appear here.",
  ]) {
    expect(screen.getByText(message, { exact: true })).toBeVisible();
  }
  expect(
    screen.getAllByText("Missing data", { exact: true }).length,
  ).toBeGreaterThan(0);
  expect(screen.getByText("Logging completeness · 0%")).toBeVisible();
  expect(screen.queryByText("0 AU", { exact: true })).toBeNull();
  expect(
    screen.queryByRole("heading", { name: /notifications|injury/i }),
  ).toBeNull();
});

it("switches the destination team and hides unsupported upcoming data", () => {
  mount({
    kind: "ready",
    data: {
      ...empty,
      wellnessCompleted: true,
      upcoming: null,
      teams: [
        { id: "first", name: "Falcons" },
        { id: "second", name: "Tigers" },
      ],
      weeklyLoad: { value: 0, state: "available" },
    },
  });
  expect(screen.getByText("Completed today", { exact: true })).toBeVisible();
  expect(screen.getByText("0 AU", { exact: true })).toBeVisible();
  expect(screen.queryByText("Upcoming training")).toBeNull();
  fireEvent.change(screen.getByLabelText("Switch team"), {
    target: { value: "second" },
  });
  expect(screen.getByRole("link", { name: "Open team" })).toHaveAttribute(
    "href",
    "/athlete/teams?team=second",
  );
});

it("preserves aggregate API metric states and teams without deriving statistics", () => {
  const emptyMetric = {
    status: "insufficient_data",
    value: null,
    reason: "missing_observation",
  };
  const day = "2026-12-17";
  const contract = dashboardSchema.parse({
    profile: {
      id: "8618e193-4493-4145-a67a-b3ff1cfef103",
      display_name: "Alex",
      role: "athlete",
      timezone: "Asia/Colombo",
    },
    memberships: [],
    readiness: null,
    wellness_today: null,
    recent_training_logs: [],
    upcoming_sessions: [],
    analytics: { day, data_quality: { provisional: true } },
    weekly_training_load: emptyMetric,
    trends: [
      {
        day,
        acute_ewma: { status: "ok", value: 0 },
        chronic_ewma: { status: "undefined", value: null },
        wellness_score: emptyMetric,
      },
    ],
    logging_completeness: { training: { status: "ok", value: 0 } },
    unread_notification_count: { status: "unavailable", value: null },
  });
  const model = readDashboard(contract);
  expect(model.wellnessCompleted).toBeNull();
  expect(model.weeklyLoad).toEqual({ value: null, state: "missing" });
  expect(model.trends[0].acute).toEqual({ value: 0, state: "available" });
  expect(model.trends[0].chronic).toEqual({ value: null, state: "undefined" });
  expect(model.trends[0].wellness).toEqual({ value: null, state: "missing" });
});
