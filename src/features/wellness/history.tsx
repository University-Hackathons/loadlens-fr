"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { scales, wellnessCopy } from "./copy";
import { calendarDays, metrics, type Entry, type Metric } from "./schema";

const selectStyle =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2 text-base focus-visible:outline-2 focus-visible:outline-ring sm:w-auto";

export function WellnessHistory({
  date,
  entries,
  days,
  setDays,
}: {
  date: string;
  entries: Entry[];
  days: 7 | 30;
  setDays: (days: 7 | 30) => void;
}) {
  const { locale } = useLocale();
  const text = wellnessCopy(locale);
  const [metric, setMetric] = useState<Metric>("sleep_quality");
  const [low, high] = scales[metric];
  const shortDate = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "Asia/Colombo",
    month: "short",
    day: "numeric",
  });
  const longDate = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
  });
  const format = (day: string, formatter = shortDate) =>
    formatter.format(new Date(day + "T00:00:00Z"));
  const calendar = calendarDays(date, days, entries);
  const chart = calendar.map(({ date, entry }) => ({
    date: format(date),
    rating: entry?.[metric] ?? null,
  }));
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("history")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor="wellness-days">{text("range")}</Label>
          <select
            id="wellness-days"
            value={days}
            onChange={(e) => setDays(e.target.value === "30" ? 30 : 7)}
            className={selectStyle}
          >
            <option value="7">{text("seven")}</option>
            <option value="30">{text("thirty")}</option>
          </select>
        </div>
        {!calendar.some((day) => day.entry) ? (
          <p className="text-sm text-muted-foreground">{text("noData")}</p>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="wellness-metric">{text("trend")}</Label>
                <select
                  id="wellness-metric"
                  value={metric}
                  onChange={(e) => {
                    const selected = metrics.find(
                      (key) => key === e.target.value,
                    );
                    if (selected) setMetric(selected);
                  }}
                  className={selectStyle}
                >
                  {metrics.map((key) => (
                    <option key={key} value={key}>
                      {text(key)}
                    </option>
                  ))}
                </select>
              </div>
              <div aria-hidden className="h-44 w-full min-w-0 text-xs">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart
                    accessibilityLayer={false}
                    data={chart}
                    margin={{ left: 0, right: 12, top: 10, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="date"
                      tickMargin={6}
                      minTickGap={22}
                      tickLine={false}
                      stroke="var(--muted-foreground)"
                    />
                    <YAxis
                      width={24}
                      domain={[1, 5]}
                      ticks={[1, 2, 3, 4, 5]}
                      tickLine={false}
                      stroke="var(--muted-foreground)"
                    />
                    <Line
                      type="linear"
                      dataKey="rating"
                      connectNulls={false}
                      stroke="var(--primary)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "var(--primary)" }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground">
                1 · {text(low)} / 5 · {text(high)}. {text("gaps")}
              </p>
            </div>
          </>
        )}
        <ul className="divide-y">
          {[...calendar].reverse().map(({ date, entry }) => (
            <li key={date} className="py-2">
              {entry ? (
                <details>
                  <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 font-medium">
                    <time dateTime={date}>{format(date, longDate)}</time>
                    <span className="text-primary">
                      {text("completed")} · {text(metric)} {entry[metric]}/5
                    </span>
                  </summary>
                  <dl className="grid grid-cols-2 gap-2 py-2 sm:grid-cols-3">
                    {metrics.map((key) => (
                      <div key={key}>
                        <dt className="text-muted-foreground">{text(key)}</dt>
                        <dd className="font-medium">{entry[key]}/5</dd>
                      </div>
                    ))}
                  </dl>
                  {entry.notes && (
                    <div className="space-y-1 pb-2">
                      <p className="font-medium">{text("notes")}</p>
                      <p className="wrap-anywhere whitespace-pre-wrap">
                        {entry.notes}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {text("privacy")}
                      </p>
                    </div>
                  )}
                </details>
              ) : (
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 text-muted-foreground">
                  <time dateTime={date}>{format(date, longDate)}</time>
                  <span>{text("missing")}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
