"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { shiftDate } from "@/features/analytics/schema";
import { listTeams } from "@/features/teams/actions";
import { getReport } from "./actions";
import { reportCopy } from "./copy";
import { reportFilters, type Filters } from "./schema";
import { ReportView } from "./view";

const select =
  "min-h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3";

export function ReportsDashboard({
  accountId,
  coach = false,
  today,
  timezone,
}: {
  accountId: string;
  coach?: boolean;
  today: string;
  timezone: string;
}) {
  const { locale, copy } = useLocale();
  const text = reportCopy(locale);
  const initial: Filters = { period: "week", start: today, end: today };
  const [draft, setDraft] = useState<Filters>(initial);
  const [applied, setApplied] = useState<Filters>(initial);
  const [invalid, setInvalid] = useState(false);
  const teams = useQuery({
    queryKey: ["report-teams", accountId],
    queryFn: listTeams,
    enabled: coach,
  });
  const firstTeam = teams.data?.[0]?.id;
  const teamId = applied.teamId ?? firstTeam;
  const filters = { ...applied, teamId: coach ? teamId : undefined };
  const report = useQuery({
    queryKey: ["report", accountId, filters],
    queryFn: () => getReport(filters),
    enabled: !coach || !!teamId,
    gcTime: 0,
  });
  return (
    <section
      aria-labelledby="reports-title"
      className="loadlens-report mx-auto w-full max-w-6xl min-w-0 space-y-4"
    >
      <h1 id="reports-title" className="page-title">
        {text("title")}
      </h1>
      <Card className="print:hidden">
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5 xl:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              const result = reportFilters.safeParse({
                ...draft,
                teamId: coach ? (draft.teamId ?? firstTeam) : undefined,
              });
              if (!result.success || !draft.start || draft.start > today) {
                setInvalid(true);
                return;
              }
              setInvalid(false);
              setApplied(result.data);
            }}
          >
            {coach && (
              <div className="space-y-1">
                <Label htmlFor="report-team">{copy.chooseTeam}</Label>
                <select
                  id="report-team"
                  className={select}
                  value={draft.teamId ?? firstTeam ?? ""}
                  disabled={!teams.data?.length}
                  onChange={(event) =>
                    setDraft({ ...draft, teamId: event.target.value })
                  }
                >
                  {!teams.data?.length && (
                    <option value="">
                      {teams.isPending ? copy.loading : text("noTeams")}
                    </option>
                  )}
                  {teams.data?.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1">
              <Label htmlFor="report-period">{text("range")}</Label>
              <select
                id="report-period"
                className={select}
                value={draft.period}
                onChange={(event) => {
                  const period = event.target.value as Filters["period"];
                  setDraft({
                    ...draft,
                    period,
                    start:
                      period === "season" ? shiftDate(today, -89) : draft.start,
                    end: draft.end || today,
                  });
                }}
              >
                <option value="week">{text("week")}</option>
                <option value="range">{text("range")}</option>
                {coach && <option value="season">{text("season")}</option>}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="report-start">{text("start")}</Label>
              <Input
                id="report-start"
                type="date"
                value={draft.start}
                max={today}
                required
                onChange={(event) =>
                  setDraft({ ...draft, start: event.target.value })
                }
              />
            </div>
            {draft.period !== "week" && (
              <div className="space-y-1">
                <Label htmlFor="report-end">{text("end")}</Label>
                <Input
                  id="report-end"
                  type="date"
                  value={draft.end}
                  min={draft.start || undefined}
                  required
                  onChange={(event) =>
                    setDraft({ ...draft, end: event.target.value })
                  }
                />
              </div>
            )}
            <Button type="submit" disabled={coach && !firstTeam}>
              {text("apply")}
            </Button>
            {invalid && (
              <p
                className="text-sm text-destructive sm:col-span-2"
                role="alert"
              >
                {text("invalid")}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
      {coach && teams.isSuccess && !teams.data.length && (
        <Card>
          <CardContent>
            <p>{text("noTeams")}</p>
            <Link className="text-primary underline" href="/coach/team">
              {copy.manageTeam}
            </Link>
          </CardContent>
        </Card>
      )}
      {(coach
        ? teams.isPending || (!!teamId && report.isPending)
        : report.isPending) && <p role="status">{copy.loading}</p>}
      {report.data?.status === "expired" && (
        <p role="alert">
          {copy.expired}{" "}
          <Link className="text-primary underline" href="/login?expired=1">
            {copy.login}
          </Link>
        </p>
      )}
      {(teams.isError ||
        report.isError ||
        report.data?.status === "unavailable") && (
        <Card>
          <CardContent className="space-y-2">
            <p role="alert">{text("error")}</p>
            <Button
              variant="outline"
              onClick={() =>
                void (teams.isError ? teams.refetch() : report.refetch())
              }
            >
              {copy.retryTeams}
            </Button>
          </CardContent>
        </Card>
      )}
      {report.data?.status === "ready" && (
        <ReportView
          report={report.data.report}
          filters={filters}
          timezone={timezone}
          teamName={teams.data?.find((team) => team.id === teamId)?.name}
        />
      )}
    </section>
  );
}
