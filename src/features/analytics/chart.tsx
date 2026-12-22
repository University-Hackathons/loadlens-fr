"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as PlotTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale } from "@/i18n/locale";
import { analyticsCopy } from "./copy";

export type Series = {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
};
export type ChartCell = { value: number | null; status: string };
export type ChartRow = {
  date: string;
  cells: Record<string, ChartCell>;
  status?: string;
};

export function MetricHeading({
  title,
  help,
}: {
  title: string;
  help: string;
}) {
  const { locale } = useLocale();
  const text = analyticsCopy(locale);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start justify-between gap-2">
      <CardTitle>
        <h2>{title}</h2>
      </CardTitle>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              className="-mt-2 -mr-2 min-h-11 min-w-11 shrink-0 p-1"
              aria-label={text("explain") + " · " + title}
              onClick={() => setOpen(true)}
            />
          }
        >
          <Info aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="bottom">{help}</TooltipContent>
      </Tooltip>
      {open && (
        <Dialog title={title} onClose={() => setOpen(false)}>
          <p>{help}</p>
        </Dialog>
      )}
    </div>
  );
}

export function AnalyticsChart({
  title,
  help,
  rows,
  series,
  bars = false,
  domain,
  controls,
}: {
  title: string;
  help: string;
  rows: ChartRow[];
  series: Series[];
  bars?: boolean;
  domain?: [number, number];
  controls?: React.ReactNode;
}) {
  const { locale } = useLocale();
  const text = analyticsCopy(locale);
  const caption = useId();
  const formatDate = new Intl.DateTimeFormat(locale + "-LK", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const fullDate = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const formatNumber = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 2,
  });
  const dateLabel = (day: string) =>
    formatDate.format(new Date(day + "T00:00:00Z"));
  const data = rows.map((row) => ({
    date: row.date,
    ...Object.fromEntries(
      series.map((s) => [s.key, row.cells[s.key]?.value ?? null]),
    ),
  }));
  const hasValues = rows.some((row) =>
    series.some((s) => row.cells[s.key]?.value != null),
  );
  const unavailable = [
    ...new Set(
      rows.flatMap((row) =>
        series.map((s) => row.cells[s.key]?.status).filter(Boolean),
      ),
    ),
  ];
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--border)" />
      <XAxis
        dataKey="date"
        tickFormatter={dateLabel}
        minTickGap={25}
        stroke="var(--muted-foreground)"
        tickLine={false}
      />
      <YAxis
        width={48}
        domain={domain ?? [0, "auto"]}
        stroke="var(--muted-foreground)"
        tickLine={false}
      />
      <PlotTooltip
        labelFormatter={(value) => dateLabel(String(value))}
        contentStyle={{
          background: "var(--popover)",
          color: "var(--popover-foreground)",
          borderColor: "var(--border)",
        }}
        itemStyle={{ color: "var(--popover-foreground)" }}
        formatter={(value) =>
          typeof value === "number"
            ? formatNumber.format(value)
            : String(value ?? "")
        }
      />
    </>
  );
  return (
    <Card as="section">
      <CardHeader>
        <MetricHeading title={title} help={help} />
      </CardHeader>
      <CardContent className="space-y-3">
        {controls}
        {hasValues && (
          <>
            <div aria-hidden className="h-48 w-full min-w-0 text-xs sm:h-60">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                {bars ? (
                  <BarChart
                    data={data}
                    accessibilityLayer={false}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    {axes}
                    {series.map((s) => (
                      <Bar
                        key={s.key}
                        dataKey={s.key}
                        name={s.label}
                        fill={s.color}
                        isAnimationActive={false}
                      />
                    ))}
                  </BarChart>
                ) : (
                  <LineChart
                    data={data}
                    accessibilityLayer={false}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    {axes}
                    {series.map((s) => (
                      <Line
                        key={s.key}
                        dataKey={s.key}
                        name={s.label}
                        type="linear"
                        stroke={s.color}
                        strokeWidth={2}
                        strokeDasharray={s.dashed ? "5 3" : undefined}
                        connectNulls={false}
                        dot={{ r: 2, fill: s.color }}
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
            <ul
              aria-label={title}
              className="flex flex-wrap gap-x-4 gap-y-1 text-xs"
            >
              {series.map((s) => (
                <li key={s.key} className="flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="w-4 border-t-2"
                    style={{
                      borderColor: s.color,
                      borderTopStyle: s.dashed ? "dashed" : "solid",
                    }}
                  />
                  {s.label}
                </li>
              ))}
            </ul>
          </>
        )}
        {hasValues ? (
          <p className="text-xs text-muted-foreground">{text("gap")}</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {unavailable.join(" · ") || text("missing")}
          </p>
        )}
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">
            {text("table")}
          </summary>
          <div className="overflow-x-auto">
            <table
              className="w-full text-left text-sm"
              aria-labelledby={caption}
            >
              <caption className="sr-only" id={caption}>
                {title}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="p-2">
                    {text("date")}
                  </th>
                  {series.map((s) => (
                    <th key={s.key} scope="col" className="p-2">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={row.date}>
                    <th scope="row" className="p-2 font-medium">
                      <time dateTime={row.date}>
                        {fullDate.format(new Date(row.date + "T00:00:00Z"))}
                      </time>
                    </th>
                    {series.map((s) => {
                      const cell = row.cells[s.key];
                      return (
                        <td key={s.key} className="p-2 tabular-nums">
                          {cell?.value != null
                            ? formatNumber.format(cell.value)
                            : (cell?.status ?? text("missing"))}
                          {row.status && cell?.value != null && (
                            <span className="block text-xs text-muted-foreground">
                              {row.status}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
