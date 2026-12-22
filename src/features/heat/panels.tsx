"use client";

import { CircleHelp, Octagon, ShieldCheck, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { heatCopy } from "./copy";
import type { ForecastState, HeatForecast, HeatStatus, Weather } from "./model";

const states = {
  GO: {
    Icon: ShieldCheck,
    style: "border-success/40 bg-success/10 text-foreground",
  },
  CAUTION: {
    Icon: TriangleAlert,
    style:
      "border-amber-600/40 bg-amber-500/10 text-amber-950 dark:text-amber-200",
  },
  STOP: {
    Icon: Octagon,
    style: "border-destructive/40 bg-destructive/10 text-destructive",
  },
  UNKNOWN: {
    Icon: CircleHelp,
    style: "border-border bg-muted text-foreground",
  },
};

export function HeatBadge({ status }: { status: HeatStatus }) {
  const text = heatCopy(useLocale().locale);
  const { Icon, style } = states[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-semibold",
        style,
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {text(status)}
    </span>
  );
}

export const weatherMetrics = [
  "temperature",
  "humidity",
  "solar",
  "wind",
] as const;
export const units = {
  temperature: "°C",
  humidity: "%",
  solar: "W/m²",
  wind: "m/s",
  heatIndex: "°C",
};

export function HeatValue({
  value,
  unit,
}: {
  value: number | null | undefined;
  unit: string;
}) {
  const { locale } = useLocale();
  if (value == null) return <>{heatCopy(locale)("missing")}</>;
  return (
    <>
      {new Intl.NumberFormat(locale + "-LK", {
        maximumFractionDigits: 1,
      }).format(value)}{" "}
      {unit}
    </>
  );
}

export function ForecastWarning({ state }: { state: ForecastState }) {
  const text = heatCopy(useLocale().locale);
  if (state === "fresh") return null;
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm"
    >
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {text(state)}
    </p>
  );
}

export function HeatTimestamp({ at, zone }: { at: string; zone: string }) {
  const { locale } = useLocale();
  const formatted = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: zone,
  }).format(new Date(at));
  return <time dateTime={at}>{formatted}</time>;
}

export function WeatherCard({
  forecast,
  state,
}: {
  forecast: HeatForecast | null;
  state: ForecastState;
}) {
  const text = heatCopy(useLocale().locale);
  const weather: Weather | null = forecast?.weather ?? null;
  const zone = forecast?.zone ?? "Asia/Colombo";
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("weather")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ForecastWarning state={state} />
        <dl className="grid grid-cols-2 gap-2">
          {weatherMetrics.map((key) => (
            <div key={key} className="rounded-lg border p-2.5">
              <dt className="text-xs text-muted-foreground">{text(key)}</dt>
              <dd className="mt-1 font-semibold tabular-nums">
                <HeatValue value={weather?.[key]} unit={units[key]} />
              </dd>
            </div>
          ))}
        </dl>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
          <div>
            <dt className="text-muted-foreground">{text("source")}</dt>
            <dd>
              {forecast?.source === "Open-Meteo" ? (
                <a
                  href="https://open-meteo.com/"
                  className="text-primary underline"
                >
                  Open-Meteo
                </a>
              ) : (
                (forecast?.source ?? text("missing"))
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text("updated")}</dt>
            <dd>
              {forecast?.updatedAt ? (
                <HeatTimestamp at={forecast.updatedAt} zone={zone} />
              ) : (
                text("missing")
              )}
            </dd>
          </div>
        </dl>
        {forecast?.updatedAt && (
          <p className="text-xs text-muted-foreground">{text("retrieved")}</p>
        )}
        {!!forecast?.missingMetrics.length && (
          <p className="text-xs text-muted-foreground">
            {text("incomplete")} {forecast.missingMetrics.map(text).join(", ")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function RecommendationCard({
  forecast,
  status,
}: {
  forecast: HeatForecast | null;
  status: HeatStatus;
}) {
  const text = heatCopy(useLocale().locale);
  const assessment = forecast?.assessment;
  const rules = assessment?.rules ?? [];
  return (
    <Card as="section">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            <h2>{text("status")}</h2>
          </CardTitle>
          <HeatBadge status={status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === "UNKNOWN" && (
          <p className="text-sm text-muted-foreground">
            {text("unknownReason")}
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border p-3">
            <h3 className="text-sm font-medium">{text("heatIndex")}</h3>
            <p className="mt-1 font-semibold">
              <HeatValue value={assessment?.estimated} unit={units.heatIndex} />
            </p>
            {assessment?.method && (
              <p className="mt-1 text-xs text-muted-foreground">
                {assessment.method}
              </p>
            )}
          </div>
          <div className="rounded-lg border p-3">
            <h3 className="text-sm font-medium">{text("measured")}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {text("noMeasured")}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{text("distinction")}</p>
        <div>
          <h3 className="text-sm font-medium">{text("rules")}</h3>
          {rules.length ? (
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
              {rules.map((rule) => (
                <li key={rule.id} className="wrap-anywhere">
                  {rule.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              {text(status === "UNKNOWN" ? "ruleUnavailable" : "noRules")}
            </p>
          )}
          {assessment?.threshold != null && (
            <p className="mt-1 text-xs text-muted-foreground">
              {text("threshold")} ·{" "}
              <HeatValue value={assessment.threshold} unit="°C" />
            </p>
          )}
          {assessment?.directive && (
            <p className="mt-2 text-sm wrap-anywhere">
              {text("directive")} · {assessment.directive}
            </p>
          )}
          {assessment?.source && (
            <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">
              {text("policy")} · {assessment.source}
              {assessment.version && " · " + assessment.version}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function GuidanceCard({
  forecast,
  status,
}: {
  forecast: HeatForecast | null;
  status: HeatStatus;
}) {
  const text = heatCopy(useLocale().locale);
  const guidance = status === "UNKNOWN" ? null : forecast?.assessment.guidance;
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("guidance")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {guidance?.hydration || guidance?.rest ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            {(["hydration", "rest"] as const).map((key) => (
              <div className="space-y-1 rounded-lg border p-3" key={key}>
                <dt className="font-medium">{text(key)}</dt>
                <dd className="text-sm wrap-anywhere">
                  {guidance[key]?.text ?? text("missing")}
                </dd>
                {guidance[key]?.source && (
                  <dd>
                    <a
                      className="text-xs text-primary underline"
                      href={guidance[key].source}
                    >
                      {text("guidanceSource")}
                    </a>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">{text("noGuidance")}</p>
        )}
      </CardContent>
    </Card>
  );
}
