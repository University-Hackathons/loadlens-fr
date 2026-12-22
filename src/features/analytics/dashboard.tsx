"use client";

import { useRef, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { wellnessCopy } from "@/features/wellness/copy";
import { analyticsCopy } from "./copy";
import { AnalyticsChart, MetricHeading, type ChartCell } from "./chart";
import { RangeSelector, RestControl, type DateRange } from "./controls";
import type { MetricPoint, WellnessSeries } from "./model";
import { getAnalytics, saveRestDay } from "./actions";

const primary = "var(--primary)";
const secondary = "var(--chart-2)";

export function AnalyticsDashboard({ athleteId }: { athleteId: string }) {
  const { copy, locale } = useLocale();
  const text = analyticsCopy(locale);
  const wellnessText = wellnessCopy(locale);
  const cache = useQueryClient();
  const root = ["load-analytics", athleteId] as const;
  const [range, setRange] = useState<DateRange>();
  const [viewed, setViewed] = useState<WellnessSeries>();
  const [notice, setNotice] = useState("");
  const [restError, setRestError] = useState("");
  const guard = useRef(false);
  const profile = useQuery({
    queryKey: [...root, range ?? null],
    queryFn: () => getAnalytics(range),
    gcTime: 0,
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
  const rest = useMutation({ mutationFn: saveRestDay, retry: false });
  const data = profile.data;
  const selected =
    viewed && data?.wellnessSeries.includes(viewed)
      ? viewed
      : data?.wellnessSeries[0];
  const format = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 2,
  });
  const dates = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  function dateLabel(day: string) {
    return dates.format(new Date(day + "T00:00:00Z"));
  }
  function cell(metric: MetricPoint): ChartCell {
    return {
      value: metric.value,
      status: metric.state === "available" ? "" : text(metric.state),
    };
  }
  function value(metric: MetricPoint) {
    return metric.value === null
      ? text(metric.state === "available" ? "missing" : metric.state)
      : format.format(metric.value);
  }
  function wellnessLabel(key: WellnessSeries) {
    return key === "overall" ? text("overall") : wellnessText(key);
  }
  async function record(day: string) {
    if (guard.current) return false;
    guard.current = true;
    setNotice("");
    setRestError("");
    try {
      const result = await rest.mutateAsync(day);
      if (result.error) {
        setRestError(text(result.error));
        return false;
      }
      setNotice(text("restSaved"));
      await Promise.all([
        cache.invalidateQueries({ queryKey: root }),
        cache.invalidateQueries({ queryKey: ["readiness", athleteId] }),
        cache.invalidateQueries({ queryKey: ["athlete-dashboard", athleteId] }),
      ]);
      return true;
    } catch {
      setRestError(text("restError"));
      return false;
    } finally {
      guard.current = false;
    }
  }
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{text("title")}</h1>
        {data && (
          <RestControl
            today={data.today}
            busy={rest.isPending}
            error={restError}
            save={record}
          />
        )}
      </div>
      <p className="text-sm text-muted-foreground">{text("disclaimer")}</p>
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-accent p-3 text-sm font-medium"
        >
          {notice}
        </p>
      )}
      {data && (
        <RangeSelector
          initial={{ start: data.start, end: data.end }}
          today={data.today}
          maxDays={data.maxDays}
          apply={(next) => {
            setRange(next);
            setNotice("");
          }}
        />
      )}
      {profile.isPending || profile.isPlaceholderData ? (
        <div role="status" aria-label={copy.loading} className="space-y-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-52" />
        </div>
      ) : profile.isError || !data ? (
        <Card>
          <CardContent className="space-y-2">
            <p role="alert">{text("loadError")}</p>
            <Button variant="outline" onClick={() => void profile.refetch()}>
              {copy.retryTeams}
            </Button>
            {range && (
              <Button variant="ghost" onClick={() => setRange(undefined)}>
                {text("resetRange")}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {data.week.provisional && (
            <p className="text-sm text-muted-foreground">
              {text("provisional")}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(
              [
                ["weekly", "weeklyHelp", data.week.load, "AU"],
                ["monotony", "monotonyHelp", data.week.monotony, ""],
                ["strain", "strainHelp", data.week.strain, "AU"],
              ] as const
            ).map(([label, help, metric, unit]) => (
              <Card key={label}>
                <CardHeader>
                  <MetricHeading title={text(label)} help={text(help)} />
                </CardHeader>
                <CardContent className="space-y-1">
                  <p className="text-xl font-semibold tabular-nums">
                    {value(metric)} {metric.value !== null && unit}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {dateLabel(data.week.start)} – {dateLabel(data.week.end)}
                  </p>
                </CardContent>
              </Card>
            ))}
            <Card>
              <CardHeader>
                <MetricHeading
                  title={text("completeness")}
                  help={text("completenessHelp")}
                />
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-xl font-semibold tabular-nums">
                  {value(data.completeness.percent)}
                  {data.completeness.percent.value !== null && "%"}
                </p>
                {data.completeness.percent.value !== null && (
                  <progress
                    className="h-2 w-full accent-primary"
                    aria-label={text("completeness")}
                    value={data.completeness.percent.value}
                    max={100}
                  />
                )}
                <p className="text-xs text-muted-foreground">
                  {text("missingTraining")} ·{" "}
                  {data.completeness.missingTraining}
                </p>
                <p className="text-xs text-muted-foreground">
                  {text("wellnessDays")} ·{" "}
                  {value(data.completeness.wellnessPercent)}
                  {data.completeness.wellnessPercent.value !== null && "%"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {text("missingWellness")} ·{" "}
                  {data.completeness.missingWellness}
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <AnalyticsChart
              title={text("daily")}
              help={text("dailyHelp")}
              bars
              series={[
                { key: "load", label: text("daily") + " (AU)", color: primary },
              ]}
              rows={data.days.map((day) => ({
                date: day.date,
                cells: { load: cell(day.load) },
                status:
                  day.trainingState === "rest" ? text("restDay") : undefined,
              }))}
            />
            <AnalyticsChart
              title={text("ewma")}
              help={text("ewmaHelp")}
              series={[
                { key: "acute", label: text("acute"), color: primary },
                {
                  key: "chronic",
                  label: text("chronic"),
                  color: secondary,
                  dashed: true,
                },
              ]}
              rows={data.days.map((day) => ({
                date: day.date,
                cells: { acute: cell(day.acute), chronic: cell(day.chronic) },
              }))}
            />
            <AnalyticsChart
              title={text("acwr")}
              help={text("acwrHelp")}
              series={[{ key: "acwr", label: text("acwr"), color: primary }]}
              rows={data.days.map((day) => ({
                date: day.date,
                cells: { acwr: cell(day.acwr) },
              }))}
            />
            {selected && (
              <AnalyticsChart
                title={text("wellness")}
                help={text("wellnessHelp")}
                domain={[data.wellnessMax === 5 ? 1 : 0, data.wellnessMax]}
                controls={
                  <div className="space-y-1">
                    <Label htmlFor="wellness-series">
                      {text("wellnessMetric")}
                    </Label>
                    <select
                      id="wellness-series"
                      className="h-11 w-full min-w-0 rounded-lg border bg-card px-2"
                      value={selected}
                      onChange={(e) =>
                        setViewed(
                          data.wellnessSeries.find(
                            (metric) => metric === e.target.value,
                          ),
                        )
                      }
                    >
                      {data.wellnessSeries.map((metric) => (
                        <option key={metric} value={metric}>
                          {wellnessLabel(metric)}
                        </option>
                      ))}
                    </select>
                  </div>
                }
                series={[
                  {
                    key: "wellness",
                    label: wellnessLabel(selected),
                    color: primary,
                  },
                ]}
                rows={data.days.map((day) => ({
                  date: day.date,
                  cells: {
                    wellness: cell(
                      day.wellness[selected] ?? {
                        state: "missing",
                        value: null,
                      },
                    ),
                  },
                }))}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
