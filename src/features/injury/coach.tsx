"use client";

import { TranslationReview } from "@/components/shared/translation-review";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { listMembers, listTeams } from "@/features/teams/actions";
import {
  acknowledgeReport,
  followUpReport,
  getReport,
  listReports,
} from "./actions";
import {
  Pagination,
  ReportDetails,
  ReportFilterControl,
  ReportOverview,
} from "./components";
import { injuryCopy } from "./copy";
import {
  followUpActions,
  type FollowUpAction,
  type Report,
  type ReportFilter,
} from "./model";

const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2";

export function CoachInjuryInbox({
  coachId,
  initialTeam,
}: {
  coachId: string;
  initialTeam?: string;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const teams = useQuery({
    queryKey: ["teams", coachId, true, "list"],
    queryFn: listTeams,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const [selection, select] = useState(initialTeam);
  const team = selection
    ? teams.data?.find((item) => item.id === selection)
    : teams.data?.[0];
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <TranslationReview />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="page-title">{text("inbox")}</h1>
          <p className="text-sm text-muted-foreground">
            {text("inboxPrivacy")}
          </p>
        </div>
        {!!teams.data?.length && (
          <div className="w-full space-y-1 sm:w-56">
            <Label htmlFor="injury-inbox-team">{copy.chooseTeam}</Label>
            <select
              id="injury-inbox-team"
              className={selectClass}
              value={team?.id ?? ""}
              onChange={(event) => select(event.target.value)}
            >
              {!team && (
                <option value="" disabled>
                  {text("noTeam")}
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
        <Skeleton aria-label={copy.loading} className="h-24" />
      ) : teams.isError ? (
        <Card>
          <CardContent className="space-y-2">
            <p role="alert">{text("error")}</p>
            <Button variant="outline" onClick={() => void teams.refetch()}>
              {copy.retryTeams}
            </Button>
          </CardContent>
        </Card>
      ) : !team ? (
        <Card>
          <CardContent>
            <p>{text("noTeam")}</p>
          </CardContent>
        </Card>
      ) : (
        <TeamInbox key={team.id} coachId={coachId} teamId={team.id} />
      )}
    </div>
  );
}

function TeamInbox({ coachId, teamId }: { coachId: string; teamId: string }) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const cache = useQueryClient();
  const [filter, setFilter] = useState<ReportFilter>("all");
  const [offset, setOffset] = useState(0);
  const [selected, select] = useState<string>();
  const key = ["injury-coach", coachId, teamId] as const;
  const history = useQuery({
    queryKey: [...key, filter, offset],
    queryFn: () => listReports(offset, filter, teamId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const roster = useQuery({
    queryKey: ["injury-coach-roster", coachId, teamId],
    queryFn: () => listMembers(teamId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const name = (athleteId: string) =>
    roster.data?.find(
      (member) => member.athlete_id === athleteId && member.status === "active",
    )?.display_name ?? null;
  function refresh() {
    void cache.invalidateQueries({ queryKey: key });
  }
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("reports")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ReportFilterControl
          includeClosed={false}
          value={filter}
          change={(value) => {
            setFilter(value);
            setOffset(0);
          }}
        />
        {history.isPending || roster.isPending ? (
          <Skeleton aria-label={copy.loading} className="h-24" />
        ) : history.isError || roster.isError ? (
          <div className="space-y-2">
            <p role="alert">{text("error")}</p>
            <Button
              variant="outline"
              onClick={() => {
                void history.refetch();
                void roster.refetch();
              }}
            >
              {copy.retryTeams}
            </Button>
          </div>
        ) : !history.data.items.length ? (
          <p className="text-sm text-muted-foreground">{text("noShared")}</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {history.data.items.map((report) => (
              <li className="space-y-2 rounded-lg border p-3" key={report.id}>
                <ReportOverview
                  coach
                  report={{ ...report, athleteName: name(report.athleteId) }}
                />
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => select(report.id)}
                >
                  {text("details")}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {history.data && <Pagination page={history.data} change={setOffset} />}
      </CardContent>
      {selected && (
        <CoachReportDialog
          key={selected}
          id={selected}
          teamId={teamId}
          coachId={coachId}
          name={name}
          close={() => select(undefined)}
          refresh={refresh}
        />
      )}
    </Card>
  );
}

function CoachReportDialog({
  id,
  teamId,
  coachId,
  name,
  close,
  refresh,
}: {
  id: string;
  teamId: string;
  coachId: string;
  name: (athlete: string) => string | null;
  close: () => void;
  refresh: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const cache = useQueryClient();
  const key = ["injury-coach-detail", coachId, teamId, id] as const;
  const query = useQuery({
    queryKey: key,
    queryFn: () => getReport(id, teamId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  return (
    <Dialog title={text("reportDetails")} onClose={close}>
      {query.isPending ? (
        <Skeleton aria-label={copy.loading} className="h-24" />
      ) : query.isError ? (
        <p role="alert">{text("error")}</p>
      ) : !query.data || query.data.teamId !== teamId ? (
        <p role="alert">{text("unavailable")}</p>
      ) : (
        <CoachReview
          report={{ ...query.data, athleteName: name(query.data.athleteId) }}
          teamId={teamId}
          saved={(report) => {
            cache.setQueryData(key, report);
            refresh();
          }}
          unavailable={() => {
            void query.refetch();
            refresh();
          }}
        />
      )}
    </Dialog>
  );
}

function CoachReview({
  report,
  teamId,
  saved,
  unavailable,
}: {
  report: Report;
  teamId: string;
  saved: (report: Report) => void;
  unavailable: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const [action, setAction] = useState<FollowUpAction>("check_in");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"invalid" | "changed" | "error">();
  const [notice, setNotice] = useState<"ackSaved" | "noteSaved">();
  const lock = useRef(false);
  async function submit(kind: "ack" | "followup") {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      const result =
        kind === "ack"
          ? await acknowledgeReport(report.id, teamId)
          : await followUpReport(report.id, teamId, { action, note });
      if (result.error) {
        setError(result.error);
        if (result.error === "changed") unavailable();
        return;
      }
      saved(result.report);
      if (kind === "followup") setNote("");
      setNotice(kind === "ack" ? "ackSaved" : "noteSaved");
    } catch {
      setError("error");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <ReportDetails report={report} coach />
      {notice && (
        <p role="status" className="rounded bg-accent p-2">
          {text(notice)}
        </p>
      )}
      {!report.acknowledged ? (
        <div className="space-y-2">
          <p className="text-sm">{text("ackHelp")}</p>
          <Button
            className="min-h-11"
            disabled={busy}
            onClick={() => void submit("ack")}
          >
            {busy ? copy.loading : text("acknowledgement")}
          </Button>
        </div>
      ) : (
        <fieldset disabled={busy} className="space-y-2 rounded-lg border p-3">
          <legend className="px-1 font-medium">{text("followup")}</legend>
          <p className="text-xs text-muted-foreground">
            {text("noteVisibility")}
          </p>
          <Label htmlFor="injury-followup-action">{text("action")}</Label>
          <select
            id="injury-followup-action"
            className={selectClass}
            value={action}
            onChange={(event) =>
              setAction(event.target.value as FollowUpAction)
            }
          >
            {followUpActions.map((item) => (
              <option key={item} value={item}>
                {text(item)}
              </option>
            ))}
          </select>
          <Label htmlFor="injury-followup-note">
            {text("note")} · {copy.optional}
          </Label>
          <textarea
            id="injury-followup-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={500}
            className="w-full rounded-lg border border-input bg-card p-3 text-base"
            aria-describedby="injury-note-help"
          />
          <p id="injury-note-help" className="text-xs text-muted-foreground">
            {text("followupHelp")}
          </p>
          <Button
            className="min-h-11"
            disabled={busy}
            onClick={() => void submit("followup")}
          >
            {busy ? copy.loading : text("saveNote")}
          </Button>
        </fieldset>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {text(error)}
        </p>
      )}
    </div>
  );
}
