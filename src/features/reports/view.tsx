"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnalyticsChart } from "@/features/analytics/chart";
import { shiftDate } from "@/features/analytics/schema";
import { readinessCopy } from "@/features/readiness/copy";
import { heatCopy } from "@/features/heat/copy";
import { listVenues } from "@/features/teams/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TranslationReview } from "@/components/shared/translation-review";
import { useLocale } from "@/i18n/locale";
import { reportCopy } from "./copy";
import { exportCoachReport } from "./actions";
import type { Filters, Report } from "./schema";

const statusLabels = {
  GREEN: "green",
  AMBER: "amber",
  RED: "red",
  INSUFFICIENT_DATA: "insufficient_data",
} as const;
const readinessColors = {
  GREEN: "bg-emerald-600",
  AMBER: "bg-amber-500",
  RED: "bg-red-600",
  INSUFFICIENT_DATA: "bg-muted-foreground",
} as const;

export function downloadReport(csv: string) {
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "loadlens-report.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Section({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <Card as="section" className="print:break-inside-avoid">
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {help && <p className="text-sm text-muted-foreground">{help}</p>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ExportControls({ filters }: { filters: Filters }) {
  const { locale, copy } = useLocale();
  const text = reportCopy(locale);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      const csv = await exportCoachReport(filters);
      if (csv === null) setFailed(true);
      else downloadReport(csv);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2 print:hidden">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => void save()}>
          {busy ? copy.loading : text("csv")}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          {text("print")}
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          {text("exportError")}
        </p>
      )}
    </div>
  );
}

export function ReportView({
  report,
  filters,
  teamName,
  timezone,
}: {
  report: Report;
  filters: Filters;
  teamName?: string;
  timezone: string;
}) {
  const { locale } = useLocale();
  const text = reportCopy(locale);
  const readinessText = readinessCopy(locale);
  const heatText = heatCopy(locale);
  const number = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 1,
  });
  const percentage = new Intl.NumberFormat(locale + "-LK", {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const date = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const timestamp = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  });
  const format = (value: number | null) =>
    value === null ? text("missing") : number.format(value);
  const range = date.formatRange(
    new Date(report.window.start + "T00:00:00Z"),
    new Date(shiftDate(report.window.until, -1) + "T00:00:00Z"),
  );
  const rate = ({
    expected,
    completed,
    percent,
  }: Report["compliance"]["sessions"]) =>
    percent === null
      ? text("missing")
      : `${percentage.format(percent / 100)} (${number.format(completed)}/${number.format(expected)})`;
  const cell = (value: number | null) => ({
    value,
    status: value === null ? "missing" : "available",
  });
  const rows = report.days.map((day) => ({
    date: day.day,
    cells: { load: cell(day.total_load), wellness: cell(day.mean_wellness) },
  }));
  const hasObservations = rows.some(
    (row) => row.cells.load.value !== null || row.cells.wellness.value !== null,
  );
  const distribution = Object.keys(
    statusLabels,
  ) as (keyof typeof statusLabels)[];
  const total = distribution.reduce(
    (sum, key) => sum + report.readiness[key],
    0,
  );
  const venues = useQuery({
    queryKey: ["report-venues", filters.teamId],
    queryFn: () => listVenues(filters.teamId!),
    enabled: !!filters.teamId && !!report.heat_history?.length,
  });
  const label =
    filters.period === "week"
      ? "week"
      : filters.period === "season"
        ? "season"
        : "range";
  const complianceRows = (["sessions", "check_ins", "combined"] as const).map(
    (key, index) => ({
      label: text((["sessions", "checkIns", "combined"] as const)[index]),
      value: rate(report.compliance[key]),
    }),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold wrap-anywhere">
            {text(label)}
            {teamName ? " · " + teamName : ""}
          </h2>
          <p className="text-sm text-muted-foreground">
            {range} · {timezone}
          </p>
        </div>
        {filters.teamId && (
          <ExportControls key={JSON.stringify(filters)} filters={filters} />
        )}
      </div>
      {!hasObservations && (
        <p role="status" className="rounded-lg border bg-card p-3 text-sm">
          {text("empty")}
        </p>
      )}
      <Section
        title={filters.teamId ? text("overview") : text("summary")}
        help={filters.teamId ? text("privacy") : text("loadHelp")}
      >
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ...(filters.teamId
              ? [[text("athletes"), format(report.athletes)]]
              : []),
            [text("sessions"), format(report.sessions)],
            [text("load"), format(report.total_load)],
            [text("wellness"), format(report.mean_wellness)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-lg border p-3">
              <dt className="text-sm wrap-anywhere">{label}</dt>
              <dd className="font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={text("compliance")} help={text("complianceHelp")}>
        <dl className="grid gap-3 sm:grid-cols-3">
          {complianceRows.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {!!report.athlete_compliance?.length && (
          <ul className="mt-4 divide-y rounded-lg border">
            {report.athlete_compliance.map((athlete) => (
              <li
                key={athlete.athlete_id}
                className="grid min-w-0 gap-2 p-3 sm:grid-cols-3"
              >
                <strong className="wrap-anywhere">
                  {athlete.display_name}
                </strong>
                <span>
                  {text("sessions")} · {rate(athlete.compliance.sessions)}
                </span>
                <span>
                  {text("checkIns")} · {rate(athlete.compliance.check_ins)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <AnalyticsChart
        title={text("load")}
        help={text("loadHelp")}
        rows={rows}
        series={[{ key: "load", label: text("load"), color: "var(--primary)" }]}
      />
      {!filters.teamId && (
        <AnalyticsChart
          title={text("wellness")}
          help={text("wellnessHelp")}
          rows={rows}
          domain={[0, 100]}
          series={[
            {
              key: "wellness",
              label: text("wellness"),
              color: "var(--primary)",
            },
          ]}
        />
      )}
      {filters.teamId && (
        <>
          <Section title={text("readiness")} help={text("readinessHelp")}>
            <TranslationReview />
            <p className="mb-3 text-sm text-muted-foreground">
              {text("readinessDays")} ·{" "}
              {readinessText(
                report.rule_mode === "reviewed" ? "reviewed" : "unvalidated",
              )}
            </p>
            {total === 0 ? (
              <p>{text("empty")}</p>
            ) : (
              <ul className="space-y-2">
                {distribution.map((key) => (
                  <li
                    key={key}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-1 text-sm"
                  >
                    <span>{readinessText(statusLabels[key])}</span>
                    <strong>{format(report.readiness[key])}</strong>
                    <div
                      className="col-span-2 h-2 overflow-hidden rounded-full bg-muted print:hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full ${readinessColors[key]}`}
                        style={{
                          width: (100 * report.readiness[key]) / total + "%",
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          {report.coaching && (
            <Section title={text("adjustments")} help={text("adjustmentsHelp")}>
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [text("adjustments"), format(report.coaching.adjustments)],
                  [text("reviews"), format(report.coaching.reviews)],
                  [
                    text("acknowledgements"),
                    format(report.coaching.acknowledgements),
                  ],
                  [
                    text("redAdjustments"),
                    rate(report.coaching.red_alerts_followed_by_adjustment),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}
          <Section title={text("heat")} help={text("heatHelp")}>
            {!report.heat_history?.length ? (
              <p>{text("empty")}</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {report.heat_history.map((event, index) => (
                  <li
                    className="min-w-0 space-y-1 rounded-lg border p-3 text-sm print:break-inside-avoid"
                    key={event.venue_id + event.assessed_at + index}
                  >
                    <time
                      dateTime={event.assessed_at}
                      className="block text-muted-foreground"
                    >
                      {timestamp.format(new Date(event.assessed_at))}
                    </time>
                    <p className="font-medium wrap-anywhere">
                      {venues.data?.find((venue) => venue.id === event.venue_id)
                        ?.name ?? text("venue")}
                    </p>
                    <p>{heatText(event.recommendation)}</p>
                    <p>
                      {text("estimate")} · {format(event.heat_index_c)}
                      {event.heat_index_c === null ? "" : " °C"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
