"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  HeartPulse,
  Settings2,
  Users,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import {
  AnalyticsChart,
  MetricHeading,
  type ChartCell,
} from "@/features/analytics/chart";
import { analyticsCopy } from "@/features/analytics/copy";
import type { MetricPoint } from "@/features/analytics/model";
import { ReadinessSummary } from "@/features/readiness/components";
import { presentAssessment } from "@/features/readiness/adapter";
import { readinessCopy } from "@/features/readiness/copy";
import { ReportPainLink } from "@/features/injury/components";
import { QuickTrainingLink } from "@/features/training-log/quick-link";
import { trainingCopy } from "@/features/training-log/copy";
import { TodayWellnessStatus } from "@/features/wellness/status";
import { wellnessCopy } from "@/features/wellness/copy";
import { dashboardCopy } from "./copy";
import type { DashboardData, DashboardTeam } from "./model";

type State =
  | { kind: "loading" }
  | { kind: "error"; retry: () => void }
  | { kind: "ready"; data: DashboardData };

function TeamSwitcher({ teams }: { teams: DashboardTeam[] }) {
  const { copy, locale } = useLocale();
  const text = dashboardCopy(locale);
  const [selected, setSelected] = useState<string>();
  const current = teams.find((team) => team.id === selected) ?? teams[0];
  if (!current)
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{text("noTeams")}</p>
        <Link
          className={buttonVariants({
            variant: "outline",
            className: "min-h-11",
          })}
          href="/athlete/teams"
        >
          {copy.joinTeam}
        </Link>
      </div>
    );
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-0 flex-1 space-y-1">
        <Label htmlFor="dashboard-team">{copy.chooseTeam}</Label>
        <select
          id="dashboard-team"
          className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2"
          value={current.id}
          onChange={(e) => setSelected(e.target.value)}
        >
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>
      <Link
        href={"/athlete/teams?" + new URLSearchParams({ team: current.id })}
        className={buttonVariants({
          variant: "outline",
          className: "min-h-11",
        })}
      >
        {text("openTeam")}
        <ArrowUpRight aria-hidden />
      </Link>
    </div>
  );
}

export function AthleteDashboardView({
  name,
  state,
}: {
  name: string;
  state: State;
}) {
  const { locale, copy } = useLocale();
  const text = dashboardCopy(locale);
  const messages = useTranslations("common");
  const analytics = analyticsCopy(locale);
  const readiness = readinessCopy(locale);
  const wellness = wellnessCopy(locale);
  const training = trainingCopy(locale).text;
  const [showReadiness, setShowReadiness] = useState(false);
  const data = state.kind === "ready" ? state.data : undefined;
  const assessment = data?.readiness
    ? presentAssessment(data.readiness, locale)
    : null;
  const number = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 1,
  });
  const dateTime = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: data?.timezone ?? "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const date = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "UTC",
    dateStyle: "full",
  });
  const cell = (metric: MetricPoint): ChartCell => ({
    value: metric.value,
    status: metric.state === "available" ? "" : analytics(metric.state),
  });
  const metricValue = (metric: MetricPoint | null) =>
    metric?.value != null
      ? number.format(metric.value)
      : analytics(
          metric?.state === "insufficient" || metric?.state === "undefined"
            ? metric.state
            : "missing",
        );
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-5">
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="page-title wrap-anywhere">
              {messages("greeting", { name })}
            </h1>
            {data && (
              <time
                className="text-sm text-muted-foreground"
                dateTime={data.today}
              >
                {date.format(new Date(data.today + "T00:00:00Z"))}
              </time>
            )}
          </div>
          <Link
            href="/settings"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            <Settings2 aria-hidden />
            {copy.settings}
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <QuickTrainingLink className="w-full sm:w-auto" />
          <ReportPainLink className="w-full sm:w-auto" />
        </div>
      </header>
      {state.kind === "loading" && (
        <div
          role="status"
          aria-label={copy.loading}
          className="grid gap-3 md:grid-cols-2"
        >
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      )}
      {state.kind === "error" && (
        <Card>
          <CardContent className="space-y-3">
            <p role="alert">{text("loadError")}</p>
            <Button onClick={state.retry} variant="outline">
              {copy.retryTeams}
            </Button>
            <Link
              href="/athlete/recovery"
              className={buttonVariants({ variant: "ghost" })}
            >
              {wellness("title")}
            </Link>
          </CardContent>
        </Card>
      )}
      {data && (
        <>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2>{wellness("title")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <TodayWellnessStatus
                    completed={data.wellnessCompleted}
                    unavailableLabel={text("wellnessUnavailable")}
                  />
                  <Link
                    href="/athlete/recovery"
                    className={buttonVariants({
                      variant: data.wellnessCompleted ? "outline" : "default",
                      className: "min-h-11 w-full sm:w-auto",
                    })}
                  >
                    <HeartPulse aria-hidden />
                    {data.wellnessCompleted === null
                      ? wellness("title")
                      : data.wellnessCompleted
                        ? wellness("edit")
                        : text("checkIn")}
                  </Link>
                </CardContent>
              </Card>
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2 className="flex items-center gap-2">
                      <Users aria-hidden className="size-5 text-primary" />
                      {copy.myTeams}
                    </h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TeamSwitcher teams={data.teams} />
                </CardContent>
              </Card>
            </div>
            {assessment ? (
              <ReadinessSummary
                compact
                assessment={assessment}
                footer={
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="min-h-11"
                      onClick={() => setShowReadiness(true)}
                    >
                      {readiness("details")}
                    </Button>
                    <Link
                      href="/athlete/readiness"
                      className={buttonVariants({
                        variant: "ghost",
                        className: "min-h-11",
                      })}
                    >
                      {readiness("history")}
                    </Link>
                  </div>
                }
              />
            ) : (
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2>{readiness("title")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {readiness("noAssessment")}
                  </p>
                  <Link
                    href="/athlete/readiness"
                    className={buttonVariants({
                      variant: "outline",
                      className: "min-h-11",
                    })}
                  >
                    {readiness("history")}
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card as="section">
              <CardHeader>
                <CardTitle>
                  <h2>{text("recent")}</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.recent.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {text("noRecent")}
                  </p>
                ) : (
                  <ul className="divide-y">
                    {data.recent.map((session) => (
                      <li
                        key={session.id}
                        className="flex flex-wrap items-start justify-between gap-2 py-2 first:pt-0"
                      >
                        <span className="min-w-0">
                          <strong className="block">
                            {training(session.activity)}
                          </strong>
                          <time
                            className="text-sm text-muted-foreground"
                            dateTime={session.session_at}
                          >
                            {dateTime.format(new Date(session.session_at))}
                          </time>
                        </span>
                        <span className="text-sm tabular-nums">
                          {number.format(session.duration_minutes)}{" "}
                          {text("minutes")} ·{" "}
                          {number.format(session.session_load)} AU
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/athlete/training"
                  className={buttonVariants({
                    variant: "outline",
                    className: "min-h-11",
                  })}
                >
                  {text("trainingHistory")}
                </Link>
              </CardContent>
            </Card>
            {data.upcoming !== null && (
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2 className="flex items-center gap-2">
                      <CalendarDays
                        aria-hidden
                        className="size-5 text-primary"
                      />
                      {text("upcoming")}
                    </h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.upcoming.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {text("noUpcoming")}
                    </p>
                  ) : (
                    <ul className="divide-y">
                      {data.upcoming.map((plan) => (
                        <li
                          key={plan.id}
                          className="space-y-0.5 py-2 first:pt-0"
                        >
                          <p className="font-medium wrap-anywhere">
                            {plan.title}
                          </p>
                          <time
                            className="text-sm text-muted-foreground"
                            dateTime={plan.session_at}
                          >
                            {dateTime.format(new Date(plan.session_at))}
                          </time>
                          {plan.duration_minutes != null &&
                            plan.expected_rpe != null && (
                              <p className="text-xs text-muted-foreground">
                                {text("plannedEstimate")} ·{" "}
                                {number.format(plan.duration_minutes)}{" "}
                                {text("minutes")} · RPE {plan.expected_rpe}
                              </p>
                            )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
          <Card as="section">
            <CardHeader>
              <MetricHeading
                title={text("totalLoad")}
                help={analytics("weeklyHelp")}
              />
            </CardHeader>
            <CardContent className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xl font-semibold tabular-nums">
                  {metricValue(data.weeklyLoad)}
                  {data.weeklyLoad?.value != null && " AU"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {text("sevenDays")}
                </p>
                {data.trainingCoverage?.value != null && (
                  <p className="text-sm text-muted-foreground">
                    {analytics("completeness")} ·{" "}
                    {metricValue(data.trainingCoverage)}%
                  </p>
                )}
                {data.provisional && (
                  <p className="text-xs text-muted-foreground">
                    {text("provisional")}
                  </p>
                )}
              </div>
              <Link
                href="/athlete/analytics"
                className={buttonVariants({
                  variant: "outline",
                  className: "min-h-11",
                })}
              >
                {text("analytics")}
              </Link>
            </CardContent>
          </Card>
          {data.trends.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              <AnalyticsChart
                title={analytics("ewma")}
                help={analytics("ewmaHelp")}
                series={[
                  {
                    key: "acute",
                    label: analytics("acute"),
                    color: "var(--primary)",
                  },
                  {
                    key: "chronic",
                    label: analytics("chronic"),
                    color: "var(--chart-2)",
                    dashed: true,
                  },
                ]}
                rows={data.trends.map((day) => ({
                  date: day.date,
                  cells: { acute: cell(day.acute), chronic: cell(day.chronic) },
                }))}
              />
              <AnalyticsChart
                title={analytics("wellness")}
                help={analytics("wellnessHelp")}
                domain={[0, 100]}
                series={[
                  {
                    key: "wellness",
                    label: text("overallWellness"),
                    color: "var(--primary)",
                  },
                ]}
                rows={data.trends.map((day) => ({
                  date: day.date,
                  cells: { wellness: cell(day.wellness) },
                }))}
              />
            </div>
          )}
          {assessment && showReadiness && (
            <Dialog
              title={readiness("details")}
              onClose={() => setShowReadiness(false)}
            >
              <ReadinessSummary assessment={assessment} />
            </Dialog>
          )}
        </>
      )}
    </div>
  );
}
