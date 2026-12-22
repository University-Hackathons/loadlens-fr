"use client";

import { TranslationReview } from "@/components/shared/translation-review";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { listTeams } from "@/features/teams/actions";
import type { Venue } from "@/features/teams/schema";
import { useLocale } from "@/i18n/locale";
import { heatCopy } from "./copy";
import { CompareTimes, HourlyForecast } from "./hourly";
import { sessionTime, venueInstant, type SessionTime } from "./model";
import {
  GuidanceCard,
  HeatTimestamp,
  RecommendationCard,
  WeatherCard,
} from "./panels";
import { useHeatDecision, useHeatPreview, useTeamVenues } from "./queries";
import { readHeat, type HeatPlan } from "./schema";

const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2";

export function AdvisorLoading() {
  const { copy } = useLocale();
  return (
    <div role="status" aria-label={copy.loading}>
      <Skeleton className="h-24" />
    </div>
  );
}

export function AdvisorError({ retry }: { retry: () => void }) {
  const { locale, copy } = useLocale();
  return (
    <div className="space-y-2">
      <p role="alert" className="text-sm">
        {heatCopy(locale)("loadingError")}
      </p>
      <Button className="min-h-11" variant="outline" onClick={retry}>
        {copy.retryTeams}
      </Button>
    </div>
  );
}

export function HeatAdvisor({
  coachId,
  initialTeam,
  initialVenue,
  initialAt,
}: {
  coachId: string;
  initialTeam?: string;
  initialVenue?: string;
  initialAt: string;
}) {
  const { copy, locale } = useLocale();
  const text = heatCopy(locale);
  const [selectedTeam, selectTeam] = useState(initialTeam);
  const teams = useQuery({
    queryKey: ["teams", coachId, true, "list"],
    queryFn: listTeams,
    staleTime: 0,
    gcTime: 0,
  });
  const team = selectedTeam
    ? teams.data?.find((item) => item.id === selectedTeam)
    : teams.data?.[0];
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <TranslationReview />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="page-title">{text("title")}</h1>
        {!!teams.data?.length && (
          <div className="w-full space-y-1 sm:w-56">
            <Label htmlFor="heat-team">{copy.chooseTeam}</Label>
            <select
              id="heat-team"
              value={team?.id ?? ""}
              className={selectClass}
              onChange={(event) => selectTeam(event.target.value)}
            >
              {!team && (
                <option disabled value="">
                  {copy.chooseTeam}
                </option>
              )}
              {teams.data.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>
      {teams.isPending ? (
        <AdvisorLoading />
      ) : teams.isError ? (
        <AdvisorError retry={() => void teams.refetch()} />
      ) : !teams.data.length ? (
        <Card>
          <CardContent className="space-y-2">
            <p>{text("noTeams")}</p>
            <Link
              href="/coach/team"
              className={buttonVariants({ variant: "outline" })}
            >
              {copy.team}
            </Link>
          </CardContent>
        </Card>
      ) : !team ? (
        <p role="alert">{text("wrongTeam")}</p>
      ) : (
        <VenuePicker
          key={team.id}
          coachId={coachId}
          teamId={team.id}
          initialAt={initialAt}
          initialVenue={team.id === initialTeam ? initialVenue : undefined}
        />
      )}
    </div>
  );
}

function VenuePicker({
  coachId,
  teamId,
  initialAt,
  initialVenue,
}: {
  coachId: string;
  teamId: string;
  initialAt: string;
  initialVenue?: string;
}) {
  const { locale } = useLocale();
  const text = heatCopy(locale);
  const venues = useTeamVenues(coachId, teamId);
  const [selectedVenue, selectVenue] = useState(initialVenue);
  const venue =
    venues.data?.find((item) => item.id === selectedVenue) ?? venues.data?.[0];
  if (venues.isPending) return <AdvisorLoading />;
  if (venues.isError)
    return <AdvisorError retry={() => void venues.refetch()} />;
  if (!venue)
    return (
      <Card>
        <CardContent className="space-y-2">
          <p>{text("noVenues")}</p>
          <Link
            href="/coach/team"
            className={buttonVariants({ variant: "outline" })}
          >
            {text("manageVenues")}
          </Link>
        </CardContent>
      </Card>
    );
  return (
    <VenueAdvisor
      key={venue.id}
      venue={venue}
      venues={venues.data}
      teamId={teamId}
      coachId={coachId}
      selectVenue={selectVenue}
      initialAt={initialAt}
    />
  );
}

function VenueAdvisor({
  coachId,
  teamId,
  venue,
  venues,
  selectVenue,
  initialAt,
}: {
  coachId: string;
  teamId: string;
  venue: Venue;
  venues: Venue[];
  selectVenue: (id: string) => void;
  initialAt: string;
}) {
  const { copy, locale } = useLocale();
  const text = heatCopy(locale);
  const [draft, setDraft] = useState(() =>
    sessionTime(venue.timezone, new Date(initialAt)),
  );
  const [start, setStart] = useState<string | null>(initialAt);
  const [validation, setValidation] = useState(false);
  const plan: HeatPlan | null = start
    ? { team_id: teamId, venue_id: venue.id, session_at: start }
    : null;
  const query = useHeatPreview(coachId, plan);
  const forecast =
    query.data && !query.isError ? readHeat(query.data, locale) : null;
  const requested = start && sessionTime(venue.timezone, new Date(start));
  const pendingSelection =
    requested &&
    (requested.date !== draft.date || requested.time !== draft.time);
  const { state, sourceState, status, sessionPassed } =
    useHeatDecision(forecast);
  function check(value: SessionTime) {
    const instant = venueInstant(value, venue.timezone);
    setValidation(instant === null);
    if (!instant) return;
    setDraft(value);
    if (instant === start) void query.refetch();
    else setStart(instant);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check(draft);
  }

  return (
    <>
      <Card as="section">
        <CardHeader>
          <CardTitle>
            <h2>{text("selected")}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid min-w-0 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto]"
            onSubmit={submit}
          >
            <div className="min-w-0 space-y-1">
              <Label htmlFor="heat-venue">{text("venue")}</Label>
              <select
                id="heat-venue"
                className={selectClass}
                value={venue.id}
                onChange={(event) => selectVenue(event.target.value)}
              >
                {venues.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="heat-date">{text("date")}</Label>
              <Input
                id="heat-date"
                type="date"
                required
                className="h-11 w-full min-w-0"
                value={draft.date}
                onChange={(event) =>
                  setDraft({ ...draft, date: event.target.value })
                }
              />
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="heat-time">{text("time")}</Label>
              <Input
                id="heat-time"
                type="time"
                required
                className="h-11 w-full min-w-0"
                aria-describedby="heat-timezone"
                value={draft.time}
                onChange={(event) =>
                  setDraft({ ...draft, time: event.target.value })
                }
              />
            </div>
            <Button
              type="submit"
              className="min-h-11"
              disabled={query.isFetching}
            >
              {query.isFetching ? copy.loading : text("assess")}
            </Button>
          </form>
          <p id="heat-timezone" className="mt-2 text-xs text-muted-foreground">
            {venue.timezone}
          </p>
          {validation && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {text("badTime")}
            </p>
          )}
        </CardContent>
      </Card>
      {pendingSelection ? (
        <p role="status" className="text-sm text-muted-foreground">
          {text("checkSelection")}
        </p>
      ) : query.isPending ? (
        <AdvisorLoading />
      ) : (
        <>
          {query.isError ? (
            <AdvisorError retry={() => void query.refetch()} />
          ) : (
            forecast?.selectedAt && (
              <p className="text-sm wrap-anywhere text-muted-foreground">
                {venue.name} ·{" "}
                <HeatTimestamp at={forecast.selectedAt} zone={forecast.zone} />{" "}
                · {forecast.zone}
              </p>
            )
          )}
          {sessionPassed && (
            <p role="status" className="text-sm text-muted-foreground">
              {text("practicePassed")}
            </p>
          )}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <RecommendationCard forecast={forecast} status={status} />
            <WeatherCard forecast={forecast} state={state} />
          </div>
          <p className="text-sm text-muted-foreground">{text("noClearance")}</p>
          <GuidanceCard forecast={forecast} status={status} />
          <HourlyForecast forecast={forecast} state={sourceState} />
          <CompareTimes
            forecast={forecast}
            state={sourceState}
            select={check}
          />
        </>
      )}
    </>
  );
}
