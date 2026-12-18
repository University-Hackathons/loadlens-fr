"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { ReadinessBadge, RuleNotice } from "@/features/readiness/components";
import { InjuryInboxLink } from "@/features/injury/components";
import { HeatOverview } from "@/features/heat/overview";
import { listTeams } from "@/features/teams/actions";
import { getCoachDashboard } from "./actions";
import { readRoster } from "./schema";
import { coachCopy } from "./copy";
import { orderedStatuses } from "./model";
import { CoverageDetails, PriorityAlerts, RiskRoster } from "./roster";

export function CoachRiskDashboard({
  coachId,
  initialTeam,
  heatAt,
}: {
  coachId: string;
  initialTeam?: string;
  heatAt: string;
}) {
  const { locale, copy } = useLocale();
  const text = coachCopy(locale);
  const [selected, select] = useState(initialTeam);
  const teams = useQuery({
    queryKey: ["teams", coachId, true, "list"],
    queryFn: listTeams,
    staleTime: 0,
    gcTime: 0,
  });
  const team = selected
    ? teams.data?.find((item) => item.id === selected)
    : teams.data?.[0];
  const dashboard = useQuery({
    queryKey: ["coach-risk", coachId, team?.id ?? null],
    queryFn: () => getCoachDashboard(team!.id),
    enabled: !!team,
    gcTime: 0,
    staleTime: 0,
  });
  const raw = dashboard.data;
  const data = raw ? readRoster(raw, locale) : undefined;
  const maturity = data?.athletes[0]?.readiness?.maturity;
  function failure(retry: () => void) {
    return (
      <Card>
        <CardContent className="space-y-2">
          <p role="alert">{text("loadingError")}</p>
          <Button variant="outline" onClick={retry}>
            {copy.retryTeams}
          </Button>
        </CardContent>
      </Card>
    );
  }
  const pending = (
    <div
      role="status"
      aria-label={copy.loading}
      className="grid gap-3 sm:grid-cols-2"
    >
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-40" />
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="page-title">{text("title")}</h1>
        {!!teams.data?.length && (
          <div className="w-full min-w-0 space-y-1 sm:w-auto">
            <Label htmlFor="coach-risk-team">{copy.chooseTeam}</Label>
            <select
              id="coach-risk-team"
              className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2 sm:w-56"
              value={team?.id ?? ""}
              onChange={(event) => {
                const id = event.target.value;
                if (!teams.data?.some((item) => item.id === id)) return;
                select(id);
                window.history.replaceState(
                  null,
                  "",
                  "/coach?" + new URLSearchParams({ team: id }),
                );
              }}
            >
              {!team && (
                <option value="" disabled>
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
        pending
      ) : teams.isError ? (
        failure(() => void teams.refetch())
      ) : !teams.data.length ? (
        <Card>
          <CardContent className="space-y-2">
            <p>{text("emptyTeams")}</p>
            <Link
              className={buttonVariants({ variant: "outline" })}
              href="/coach/team"
            >
              {copy.team}
            </Link>
          </CardContent>
        </Card>
      ) : !team ? (
        <Card>
          <CardContent>
            <p role="alert">{text("unavailable")}</p>
          </CardContent>
        </Card>
      ) : dashboard.isPending ? (
        pending
      ) : dashboard.isError ? (
        failure(() => void dashboard.refetch())
      ) : !data || !raw ? (
        <Card>
          <CardContent>
            <p role="alert">{text("unavailable")}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{text("shared")}</p>
          {maturity && <RuleNotice maturity={maturity} />}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            <Card size="sm">
              <CardContent className="space-y-1">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <Users aria-hidden className="size-4" />
                  {text("squad")}
                </p>
                <p className="text-2xl font-semibold tabular-nums">
                  {data.squadSize}
                </p>
              </CardContent>
            </Card>
            {orderedStatuses.map((status) => (
              <Card size="sm" key={status}>
                <CardContent className="space-y-1">
                  <ReadinessBadge status={status} />
                  <p
                    className="text-2xl font-semibold tabular-nums"
                    data-testid={"risk-count-" + status}
                  >
                    {data.counts[status]}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <InjuryInboxLink teamId={team.id} />
          <PriorityAlerts
            teamId={team.id}
            alerts={data.alerts}
            pending={data.unacknowledgedFlags}
            total={data.counts.red + data.counts.amber}
          />
          <HeatOverview
            key={team.id}
            coachId={coachId}
            teamId={team.id}
            initialAt={heatAt}
          />
          <RiskRoster
            key={team.id}
            coachId={coachId}
            teamId={team.id}
            initial={raw}
          />

          <Card as="section">
            <CardHeader>
              <CardTitle>
                <h2>{text("compliance")}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <CoverageDetails coverage={data.coverage} />
              <dl className="flex flex-wrap gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">
                    {text("missingCheckIns")}
                  </dt>
                  <dd className="font-semibold">{data.missingCheckIns}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {text("missingTraining")}
                  </dt>
                  <dd className="font-semibold">{data.missingTraining}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
