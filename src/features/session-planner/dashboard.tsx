"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { listTeams, listVenues, listMembers } from "@/features/teams/actions";
import { useLocale } from "@/i18n/locale";
import { sessionTime } from "@/features/heat/model";
import { getCalendar } from "./actions";
import { TrainingCalendar } from "./calendar";
import { plannerCopy } from "./copy";
import { SessionEditor } from "./editor";
import { calendarZone, type CalendarMode, type PlanRecord } from "./model";

export function SessionPlanner({
  coachId,
  today,
  initialTeam,
}: {
  coachId: string;
  today: string;
  initialTeam?: string;
}) {
  const { locale, copy } = useLocale();
  const text = plannerCopy(locale);
  const teams = useQuery({
    queryKey: ["teams", coachId, true, "list"],
    queryFn: listTeams,
    gcTime: 0,
    staleTime: 0,
  });
  const [selected, select] = useState(initialTeam);
  const team = selected
    ? teams.data?.find((item) => item.id === selected)
    : teams.data?.[0];
  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="page-title">{text("title")}</h1>
        {!!teams.data?.length && (
          <div className="w-full space-y-1 sm:w-56">
            <Label htmlFor="planner-team">{copy.chooseTeam}</Label>
            <select
              id="planner-team"
              value={team?.id ?? ""}
              className="h-11 w-full rounded-lg border border-input bg-card px-2"
              onChange={(event) => select(event.target.value)}
            >
              {!team && (
                <option value="" disabled>
                  {copy.chooseTeam}
                </option>
              )}
              {teams.data.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>
      {teams.isPending ? (
        <Skeleton aria-label={copy.loading} className="h-36" />
      ) : teams.isError ? (
        <Card>
          <CardContent>
            <p role="alert">{text("error")}</p>
            <Button onClick={() => void teams.refetch()}>
              {copy.retryTeams}
            </Button>
          </CardContent>
        </Card>
      ) : !team ? (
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
      ) : (
        <TeamPlanner
          key={team.id}
          coachId={coachId}
          teamId={team.id}
          today={today}
        />
      )}
    </div>
  );
}

function TeamPlanner({
  coachId,
  teamId,
  today,
}: {
  coachId: string;
  teamId: string;
  today: string;
}) {
  const { locale, copy } = useLocale();
  const text = plannerCopy(locale);
  const cache = useQueryClient();
  const [day, setDay] = useState(today);
  const [mode, setMode] = useState<CalendarMode>("week");
  const [editor, showEditor] = useState<{ date: string; plan?: PlanRecord }>();
  const [notice, setNotice] = useState(false);
  const calendar = useQuery({
    queryKey: ["planner", coachId, teamId, day, mode],
    queryFn: () => getCalendar(teamId, day, mode),
    gcTime: 0,
    staleTime: 0,
  });
  const venues = useQuery({
    queryKey: ["heat-venues", coachId, teamId],
    queryFn: () => listVenues(teamId),
    gcTime: 0,
    staleTime: 0,
  });
  const members = useQuery({
    queryKey: ["planner-members", coachId, teamId],
    queryFn: () => listMembers(teamId),
    gcTime: 0,
    staleTime: 0,
  });
  function save(plan: PlanRecord) {
    showEditor(undefined);
    setNotice(true);
    setDay(
      sessionTime(plan.timezone ?? calendarZone, new Date(plan.session_at))
        .date,
    );
    void cache.invalidateQueries({ queryKey: ["planner", coachId, teamId] });
    void cache.invalidateQueries({ queryKey: ["athlete-dashboard"] });
    void cache.invalidateQueries({ queryKey: ["training-plans"] });
  }
  function open(value: { date: string; plan?: PlanRecord }) {
    setNotice(false);
    showEditor(value);
  }
  return (
    <div className="space-y-4">
      {notice && (
        <p role="status" className="rounded-md bg-accent p-3">
          {text("saved")}
        </p>
      )}
      {calendar.isPending || venues.isPending || members.isPending ? (
        <Skeleton aria-label={copy.loading} className="h-40" />
      ) : calendar.isError || venues.isError || members.isError ? (
        <Card>
          <CardContent className="space-y-2">
            <p role="alert">{text("error")}</p>
            <Button
              variant="outline"
              onClick={() => {
                void calendar.refetch();
                void venues.refetch();
                void members.refetch();
              }}
            >
              {copy.retryTeams}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {" "}
          {!venues.data.length && (
            <Card>
              <CardContent className="space-y-2">
                <p>{text("noVenues")}</p>
                <Link
                  href="/coach/team"
                  className={buttonVariants({ variant: "outline" })}
                >
                  {copy.team}
                </Link>
              </CardContent>
            </Card>
          )}
          {editor && (
            <SessionEditor
              key={editor.plan?.id ?? editor.date}
              coachId={coachId}
              teamId={teamId}
              date={editor.date}
              existing={editor.plan}
              venues={venues.data}
              members={members.data}
              close={() => showEditor(undefined)}
              saved={save}
            />
          )}
          {!editor && (
            <TrainingCalendar
              date={day}
              today={today}
              mode={mode}
              plans={calendar.data}
              venues={venues.data}
              changeDate={setDay}
              changeMode={setMode}
              create={(date) => open({ date })}
              edit={(plan) =>
                open({
                  date: sessionTime(plan.timezone, new Date(plan.session_at))
                    .date,
                  plan,
                })
              }
            />
          )}
        </>
      )}
    </div>
  );
}
