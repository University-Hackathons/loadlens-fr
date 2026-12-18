"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import { heatCopy } from "./copy";
import { ForecastWarning, HeatBadge, HeatTimestamp, HeatValue } from "./panels";
import { useHeatDecision, useHeatPreview, useTeamVenues } from "./queries";
import { readHeat } from "./schema";

export function HeatOverview({
  coachId,
  teamId,
  initialAt,
}: {
  coachId: string;
  teamId: string;
  initialAt: string;
}) {
  const { locale, copy } = useLocale();
  const text = heatCopy(locale);
  const venues = useTeamVenues(coachId, teamId);
  const venue = venues.data?.[0];
  const query = useHeatPreview(
    coachId,
    venue
      ? { team_id: teamId, venue_id: venue.id, session_at: initialAt }
      : null,
  );
  const forecast =
    query.data && !query.isError ? readHeat(query.data, locale) : null;
  const { state, status } = useHeatDecision(forecast);
  const search = new URLSearchParams({ team: teamId });
  if (venue) search.set("venue", venue.id);
  const loading = venues.isPending || (!!venue && query.isPending);
  return (
    <Card as="section" size="sm">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            <h2>{text("overview")}</h2>
          </CardTitle>
          <Link
            href={"/coach/heat?" + search}
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            {text("open")}
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading ? (
          <p role="status" className="text-sm text-muted-foreground">
            {copy.loading}
          </p>
        ) : !venue && !venues.isError ? (
          <p className="text-sm text-muted-foreground">{text("noVenues")}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <HeatBadge status={status} />
              {venue && (
                <p className="text-sm font-medium wrap-anywhere">
                  {venue.name}
                </p>
              )}
              {forecast?.selectedAt && (
                <p className="text-xs text-muted-foreground">
                  <HeatTimestamp
                    at={forecast.selectedAt}
                    zone={forecast.zone}
                  />
                </p>
              )}
            </div>
            {forecast?.assessment.estimated != null && (
              <p className="text-sm text-muted-foreground">
                {text("heatIndex")} ·{" "}
                <HeatValue value={forecast.assessment.estimated} unit="°C" />
              </p>
            )}
            <ForecastWarning state={state} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
