"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { trainingCopy } from "./copy";
import { deleteLog, listLogs, listPlans } from "./actions";
import { SessionForm, selectClass } from "./form";
import {
  activities,
  activity,
  fromColomboInput,
  type Activity,
  type TrainingLog,
} from "./schema";

const pageSize = 20;
type Selection = { kind: "edit" | "delete"; log: TrainingLog };

function startOfDay(date: string) {
  return fromColomboInput(date + "T00:00") ?? undefined;
}
function endOfDay(date: string) {
  const start = startOfDay(date);
  return start
    ? new Date(Date.parse(start) + 86_400_000).toISOString()
    : undefined;
}

export function TrainingDashboard({ athleteId }: { athleteId: string }) {
  const { locale, copy } = useLocale();
  const { text } = trainingCopy(locale);
  const cache = useQueryClient();
  const historyKey = ["training-history", athleteId] as const;
  const [activityFilter, setActivity] = useState<Activity>();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  const [selection, setSelection] = useState<Selection>();
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<{
    message: "logSaved" | "logDeleted";
    load?: number;
  }>();
  const [newSession, setNewSession] = useState(true);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const invalidRange = !!(from && to && from > to);
  const filters = {
    activity: activityFilter,
    from: startOfDay(from),
    until: endOfDay(to),
    offset: page * pageSize,
  };
  const history = useQuery({
    queryKey: [...historyKey, filters],
    queryFn: () => listLogs(filters),
    enabled: !invalidRange,
    gcTime: 0,
  });
  const plans = useQuery({
    queryKey: ["training-plans", athleteId],
    queryFn: listPlans,
    gcTime: 0,
  });
  const removal = useMutation({ mutationFn: deleteLog, retry: false });
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  });
  function refresh() {
    setPage(0);
    void cache.invalidateQueries({ queryKey: historyKey });
    void cache.invalidateQueries({ queryKey: ["load-analytics", athleteId] });
    void cache.invalidateQueries({ queryKey: ["readiness", athleteId] });
    void cache.invalidateQueries({
      queryKey: ["athlete-dashboard", athleteId],
    });
  }
  function saved(log: TrainingLog) {
    if (selection) setSelection(undefined);
    else setNewSession(false);
    setSummary({ message: "logSaved", load: log.session_load });
    refresh();
  }
  async function remove(log: TrainingLog) {
    if (busy) return;
    setBusy(true);
    setDeleteFailed(false);
    try {
      if (!(await removal.mutateAsync(log.id))) {
        setDeleteFailed(true);
        return;
      }
      setSelection(undefined);
      setSummary({ message: "logDeleted" });
      refresh();
    } catch {
      setDeleteFailed(true);
    } finally {
      setBusy(false);
    }
  }
  const formPlans = { plans: plans.data ?? [], planError: plans.isError };
  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <Card as="section" id="quick-log" className="scroll-mt-4">
        <CardHeader>
          <h1 className="page-title">{text("quickLog")}</h1>
        </CardHeader>
        <CardContent className="space-y-3">
          {summary && (
            <p
              className="flex items-center gap-2 rounded-lg bg-accent p-3 font-medium"
              role="status"
            >
              <CheckCircle2 className="size-5 shrink-0 text-primary" />
              <span>
                {text(summary.message)}{" "}
                {summary.load !== undefined && (
                  <span>
                    {text("sessionLoad")} · {summary.load} {text("units")}
                  </span>
                )}
              </span>
            </p>
          )}
          {newSession ? (
            <SessionForm {...formPlans} saved={saved} />
          ) : (
            <Button
              type="button"
              className="min-h-12 w-full"
              onClick={() => {
                setNewSession(true);
                setSummary(undefined);
              }}
            >
              {text("logAnother")}
            </Button>
          )}
        </CardContent>
      </Card>
      <Card as="section">
        <CardHeader>
          <CardTitle>
            <h2>{text("history")}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="col-span-2 space-y-1 sm:col-span-1">
              <Label htmlFor="history-activity">{text("activityType")}</Label>
              <select
                id="history-activity"
                className={selectClass}
                value={activityFilter ?? ""}
                onChange={(e) => {
                  setActivity(activity.safeParse(e.target.value).data);
                  setPage(0);
                }}
              >
                <option value="">{text("allActivities")}</option>
                {activities.map((v) => (
                  <option key={v} value={v}>
                    {text(v)}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="history-from">{text("fromDate")}</Label>
              <Input
                id="history-from"
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(0);
                }}
              />
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="history-to">{text("toDate")}</Label>
              <Input
                id="history-to"
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>
          {invalidRange ? (
            <p role="alert">{text("dateRange")}</p>
          ) : history.isPending ? (
            <div aria-label={copy.loading} role="status">
              <Skeleton className="h-24" />
            </div>
          ) : history.isError ? (
            <div className="space-y-2">
              <p role="alert">{text("historyError")}</p>
              <Button variant="outline" onClick={() => void history.refetch()}>
                {copy.retryTeams}
              </Button>
            </div>
          ) : !history.data.items.length ? (
            <p className="py-4 text-muted-foreground">
              {text(from || to || activityFilter ? "historyEmpty" : "firstLog")}
            </p>
          ) : (
            <ul className="divide-y">
              {history.data.items.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-start justify-between gap-2 py-3"
                >
                  <div className="min-w-0 space-y-1 wrap-anywhere">
                    <p className="font-semibold">{text(log.activity)}</p>
                    <p className="text-muted-foreground">
                      {format.format(new Date(log.session_at))}
                    </p>
                    <p>
                      {text("duration")} · {log.duration_minutes} · RPE{" "}
                      {log.rpe}/10
                    </p>
                    <p>
                      {text("sessionLoad")} ·{" "}
                      <strong>
                        {log.session_load} {text("units")}
                      </strong>
                    </p>
                    {log.notes && (
                      <p className="whitespace-pre-wrap text-muted-foreground">
                        {log.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={text("editLog")}
                      onClick={() => setSelection({ kind: "edit", log })}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      aria-label={text("deleteLog")}
                      onClick={() => {
                        setDeleteFailed(false);
                        setSelection({ kind: "delete", log });
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!invalidRange &&
            history.data &&
            (page > 0 || history.data.total > pageSize * (page + 1)) && (
              <div className="flex flex-wrap justify-between gap-2">
                <Button
                  variant="outline"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  {text("prevPage")}
                </Button>
                <Button
                  variant="outline"
                  disabled={history.data.total <= pageSize * (page + 1)}
                  onClick={() => setPage(page + 1)}
                >
                  {text("nextPage")}
                </Button>
              </div>
            )}
        </CardContent>
      </Card>
      {selection && (
        <Dialog
          title={text(selection.kind === "edit" ? "editLog" : "deleteLog")}
          busy={busy}
          onClose={() => setSelection(undefined)}
        >
          {selection.kind === "edit" ? (
            <SessionForm
              key={selection.log.id}
              existing={selection.log}
              {...formPlans}
              busyChanged={setBusy}
              saved={saved}
            />
          ) : (
            <div className="space-y-4">
              <p>{text("deletePrompt")}</p>
              <p className="text-muted-foreground">
                {text(selection.log.activity)} ·{" "}
                {format.format(new Date(selection.log.session_at))}
              </p>
              {deleteFailed && (
                <p role="alert" className="text-destructive">
                  {text("trainingError")}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => setSelection(undefined)}
                >
                  {copy.cancelTeam}
                </Button>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={() => void remove(selection.log)}
                >
                  {busy ? copy.loading : text("deleteLog")}
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
}
