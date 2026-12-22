"use client";

import { useId, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { heatCopy } from "./copy";
import {
  sessionTime,
  visibleStatus,
  type ForecastState,
  type HeatForecast,
} from "./model";
import { HeatBadge, HeatValue, units, weatherMetrics } from "./panels";

const metrics = ["heatIndex", ...weatherMetrics] as const;
type Metric = (typeof metrics)[number];

function times(zone: string, locale: string) {
  const time = new Intl.DateTimeFormat(locale + "-LK", {
    timeStyle: "short",
    timeZone: zone,
  });
  return (at: string) => time.format(new Date(at));
}

export function HourlyForecast({
  forecast,
  state,
}: {
  forecast: HeatForecast | null;
  state: ForecastState;
}) {
  const { locale } = useLocale();
  const text = heatCopy(locale);
  const [metric, setMetric] = useState<Metric>("temperature");
  const id = useId();
  const formatTime = times(forecast?.zone ?? "Asia/Colombo", locale);
  const rows = (forecast?.hours ?? []).map((hour) => ({
    at: hour.at,
    value: metric === "heatIndex" ? hour.estimated : hour.weather[metric],
    status: visibleStatus(state, hour.status, hour.officialClosure),
  }));
  const unit = units[metric];
  const hasData = rows.some((row) => row.value !== null);
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("hourly")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor={id}>{text("metric")}</Label>
          <select
            id={id}
            className="min-h-11 max-w-full rounded-lg border border-input bg-card px-2"
            value={metric}
            onChange={(event) =>
              setMetric(
                metrics.find((item) => item === event.target.value) ??
                  "temperature",
              )
            }
          >
            {metrics.map((key) => (
              <option value={key} key={key}>
                {text(key)} ({units[key]})
              </option>
            ))}
          </select>
        </div>
        {hasData && (
          <div
            aria-hidden
            className="h-48 min-w-0 text-xs sm:h-60"
            data-testid="hourly-forecast-chart"
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart
                data={rows}
                accessibilityLayer={false}
                margin={{ left: 0, right: 10, top: 12 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="at"
                  tickFormatter={formatTime}
                  minTickGap={22}
                  tickLine={false}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  width={48}
                  unit={unit}
                  domain={["auto", "auto"]}
                  tickLine={false}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  labelFormatter={(value) => formatTime(String(value))}
                  contentStyle={{
                    background: "var(--popover)",
                    borderColor: "var(--border)",
                    color: "var(--popover-foreground)",
                  }}
                  itemStyle={{ color: "var(--popover-foreground)" }}
                />
                <Line
                  dataKey="value"
                  name={text(metric)}
                  unit={" " + unit}
                  type="linear"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  isAnimationActive={false}
                  connectNulls={false}
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {text(hasData ? "gaps" : "missing")}
        </p>
        {rows.length > 0 && (
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center font-medium">
              {text("table")}
            </summary>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{text("hourly")}</caption>
                <thead className="border-b">
                  <tr>
                    {(["time", metric, "status"] as const).map((key) => (
                      <th key={key} scope="col" className="p-2">
                        {text(key)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((row) => (
                    <tr key={row.at}>
                      <th scope="row" className="p-2">
                        <time dateTime={row.at}>{formatTime(row.at)}</time>
                      </th>
                      <td className="p-2">
                        <HeatValue value={row.value} unit={unit} />
                      </td>
                      <td className="p-2">
                        <HeatBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}

export function CompareTimes({
  forecast,
  state,
  select,
}: {
  forecast: HeatForecast | null;
  state: ForecastState;
  select: (value: ReturnType<typeof sessionTime>) => void;
}) {
  const { locale } = useLocale();
  const text = heatCopy(locale);
  const formatTime = times(forecast?.zone ?? "Asia/Colombo", locale);
  const choices = forecast?.alternatives ?? [];
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("alternatives")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {forecast && choices.length > 0 ? (
          <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto p-0.5 sm:grid-cols-2 xl:grid-cols-3">
            {choices.map((hour) => (
              <div
                key={hour.at}
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border p-2"
              >
                <div className="space-y-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <time dateTime={hour.at} className="text-sm font-medium">
                      {formatTime(hour.at)}
                    </time>
                    <HeatBadge
                      status={visibleStatus(
                        state,
                        hour.status,
                        hour.officialClosure,
                      )}
                    />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {text("heatIndex")} ·{" "}
                    <HeatValue value={hour.estimated} unit={units.heatIndex} />
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() =>
                    select(sessionTime(forecast.zone, new Date(hour.at)))
                  }
                  aria-label={text("useTime") + " · " + formatTime(hour.at)}
                >
                  {text("useTime")}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {text("noAlternatives")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
