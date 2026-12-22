"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLocale } from "@/i18n/locale";
import { readHeat } from "@/features/heat/schema";
import { useHeatDecision, useHeatPreview } from "@/features/heat/queries";
import {
  ForecastWarning,
  HeatBadge,
  HeatTimestamp,
  HeatValue,
} from "@/features/heat/panels";
import { ReadinessBadge, RuleNotice } from "@/features/readiness/components";
import { presentAssessment } from "@/features/readiness/adapter";
import { plannerCopy } from "./copy";
import type { Member } from "@/features/teams/schema";
import type { Projection } from "./model";
import type { MetricPoint } from "@/features/analytics/model";

export function WorkloadPreview({
  preview,
  members,
  changed,
  pending,
  failed,
  update,
}: {
  preview: Projection | null;
  members: Member[];
  changed: boolean;
  pending: boolean;
  failed: boolean;
  update: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = plannerCopy(locale);
  const format = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 2,
  });
  const value = (point: MetricPoint) =>
    point.value === null
      ? text(point.state === "insufficient" ? "insufficient" : "missing")
      : format.format(point.value);
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("previewTitle")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{text("previewHelp")}</p>
        <Button
          className="min-h-11"
          type="button"
          onClick={update}
          disabled={pending}
        >
          {pending ? copy.loading : text("preview")}
        </Button>
        {failed && (
          <p role="alert" className="text-sm text-destructive">
            {text("error")}
          </p>
        )}
        {changed && (
          <p role="status" className="text-sm text-muted-foreground">
            {text("changed")}
          </p>
        )}
        {!changed &&
          preview?.athletes.map((athlete) => {
            const readiness = athlete.readiness
              ? presentAssessment(athlete.readiness, locale)
              : null;
            return (
              <article
                key={athlete.athleteId}
                className="space-y-2 rounded-lg border p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold wrap-anywhere">
                    {members.find(
                      (member) => member.athlete_id === athlete.athleteId,
                    )?.display_name ?? text("missing")}
                  </h3>
                  <span className="text-sm">
                    {text("estimated")} · {format.format(athlete.estimatedLoad)}{" "}
                    AU
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p>
                    {text("readiness")} {readiness?.day}
                  </p>
                  <ReadinessBadge
                    status={readiness?.status ?? "insufficient_data"}
                  />
                  {readiness && (
                    <>
                      <RuleNotice maturity={readiness.maturity} />
                      {!!readiness.indicators.length && (
                        <ul className="ml-4 list-disc">
                          {readiness.indicators.map((indicator) => (
                            <li key={indicator.id}>
                              {indicator.title}
                              {indicator.description &&
                                " · " + indicator.description}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
                <p className="text-sm">
                  {text("otherScheduled")} ·{" "}
                  {format.format(athlete.otherScheduled)} AU
                </p>
                {athlete.restConflict && (
                  <p role="status" className="text-sm">
                    {text("restConflict")}
                  </p>
                )}
                <table className="w-full table-fixed text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs text-muted-foreground">
                      <th scope="col" className="p-1">
                        {text("metric")}
                      </th>
                      <th scope="col" className="p-1">
                        {text("current")}
                        <span className="block">{athlete.currentDay}</span>
                      </th>
                      <th scope="col" className="p-1">
                        {text("projected")}
                        <span className="block">{athlete.projectedDay}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {athlete.metrics.map((metric) => (
                      <tr key={metric.key}>
                        <th
                          scope="row"
                          className="p-1 text-xs font-medium wrap-anywhere"
                        >
                          {text(metric.key)}
                          {metric.key !== "acwr" && " (AU)"}
                        </th>
                        <td className="p-1 wrap-anywhere">
                          {value(metric.current)}
                        </td>
                        <td className="p-1 wrap-anywhere">
                          {value(metric.projected)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            );
          })}
      </CardContent>
    </Card>
  );
}

export function PlannerHeat({
  coachId,
  teamId,
  venueId,
  start,
}: {
  coachId: string;
  teamId: string;
  venueId: string;
  start: string;
}) {
  const { locale, copy } = useLocale();
  const text = plannerCopy(locale);
  const query = useHeatPreview(coachId, {
    team_id: teamId,
    venue_id: venueId,
    session_at: start,
  });
  const forecast =
    query.data && !query.isError ? readHeat(query.data, locale) : null;
  const { state, status } = useHeatDecision(forecast);
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("heat")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {query.isPending ? (
          <p role="status">{copy.loading}</p>
        ) : (
          <>
            <HeatBadge status={status} />
            <ForecastWarning state={state} />
            {forecast && (
              <>
                <p className="text-sm">
                  <HeatTimestamp at={start} zone={forecast.zone} />
                </p>
                <p className="text-sm">
                  {forecast.assessment.method} ·{" "}
                  <HeatValue value={forecast.assessment.estimated} unit="°C" />
                </p>
                {forecast.assessment.rules.map((rule) => (
                  <p key={rule.id} className="text-sm">
                    {rule.text}
                  </p>
                ))}
              </>
            )}
          </>
        )}
        <p className="text-xs text-muted-foreground">{text("heatHelp")}</p>
        <Link
          href={
            "/coach/heat?" +
            new URLSearchParams({ team: teamId, venue: venueId, at: start })
          }
          className={buttonVariants({
            variant: "outline",
            className: "min-h-11",
          })}
        >
          {text("openHeat")}
        </Link>
      </CardContent>
    </Card>
  );
}
