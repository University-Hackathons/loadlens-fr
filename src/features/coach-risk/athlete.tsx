"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCheck, ClipboardPenLine } from "lucide-react";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { AnalyticsChart, type ChartCell } from "@/features/analytics/chart";
import { analyticsCopy } from "@/features/analytics/copy";
import type { MetricPoint } from "@/features/analytics/model";
import {
  ReadinessBadge,
  ReadinessSummary,
} from "@/features/readiness/components";
import {
  acknowledgeFlag,
  getAthleteReview,
  recordCoachingAction,
} from "./actions";
import { readReview } from "./schema";
import { CoverageDetails } from "./roster";
import { coachCopy } from "./copy";
import {
  prioritize,
  type CoachingInput,
  type ReviewScope,
  type RiskAlert,
} from "./model";

type DialogState = { kind: "ack"; alert: RiskAlert } | { kind: "record" };

export function CoachAthleteReview({
  coachId,
  teamId,
  athleteId,
}: {
  coachId: string;
  teamId: string;
  athleteId: string;
}) {
  const { copy, locale } = useLocale();
  const text = coachCopy(locale);
  const analytics = analyticsCopy(locale);
  const cache = useQueryClient();
  const scope = { teamId, athleteId };
  const key = ["coach-athlete-review", coachId, teamId, athleteId] as const;
  const [dialog, setDialog] = useState<DialogState>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const busy = useRef(false);
  const query = useQuery({
    queryKey: key,
    queryFn: () => getAthleteReview(scope),
    staleTime: 0,
    gcTime: 0,
  });
  const action = useMutation({
    mutationFn: (input: CoachingInput) => recordCoachingAction(scope, input),
    retry: false,
  });
  const acknowledgement = useMutation({
    mutationFn: (alert: RiskAlert) =>
      acknowledgeFlag(scope, alert.id, alert.day),
    retry: false,
  });
  const saving = action.isPending || acknowledgement.isPending;
  const data = query.data ? readReview(query.data, locale) : undefined;
  const dateTime = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: data?.athlete.readiness?.timezone ?? "Asia/Colombo",
  });
  function chart(metric: MetricPoint): ChartCell {
    return {
      value: metric.value,
      status: metric.state === "available" ? "" : analytics(metric.state),
    };
  }
  function open(next: DialogState) {
    setError("");
    setNotice("");
    setDialog(next);
  }
  async function submit(form: FormEvent<HTMLFormElement>) {
    form.preventDefault();
    if (!dialog || busy.current) return;
    setError("");
    let input: CoachingInput | undefined;
    if (dialog.kind === "record") {
      const values = new FormData(form.currentTarget);
      const type = z
        .enum(["adjustment", "follow_up"])
        .safeParse(values.get("kind"));
      const note = z
        .string()
        .trim()
        .min(1)
        .max(1000)
        .refine((value) => !value.includes("\0"))
        .safeParse(values.get("note"));
      const rawDate = values.get("follow_up");
      const due = rawDate ? z.iso.date().safeParse(rawDate) : undefined;
      if (!type.success || !note.success || (due && !due.success)) {
        setError(text("validation"));
        return;
      }
      input = {
        kind: type.data,
        note: note.data,
        followUpDate: due?.data ?? null,
      };
    }
    busy.current = true;
    try {
      const result =
        dialog.kind === "ack"
          ? await acknowledgement.mutateAsync(dialog.alert)
          : await action.mutateAsync(input!);
      if (result.error) {
        setError(text(result.error));
        if (result.error === "changed")
          await Promise.all([
            cache.invalidateQueries({ queryKey: key }),
            cache.invalidateQueries({
              queryKey: ["coach-risk", coachId, teamId],
            }),
          ]);
        return;
      }
      setNotice(text(dialog.kind === "ack" ? "ackSaved" : "saved"));
      setDialog(undefined);
      await Promise.all([
        cache.invalidateQueries({ queryKey: key }),
        cache.invalidateQueries({ queryKey: ["coach-risk", coachId, teamId] }),
      ]);
    } catch {
      setError(text("mutationError"));
    } finally {
      busy.current = false;
    }
  }
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <Link
        href={"/coach?" + new URLSearchParams({ team: teamId })}
        className={buttonVariants({
          variant: "outline",
          className: "min-h-11",
        })}
      >
        <ArrowLeft aria-hidden />
        {text("back")}
      </Link>
      {query.isPending ? (
        <div role="status" aria-label={copy.loading}>
          <Skeleton className="h-36" />
        </div>
      ) : query.isError ? (
        <Card>
          <CardContent className="space-y-2">
            <p role="alert">{text("athleteError")}</p>
            <Button variant="outline" onClick={() => void query.refetch()}>
              {copy.retryTeams}
            </Button>
          </CardContent>
        </Card>
      ) : !data ? (
        <Card>
          <CardContent>
            <p role="alert">{text("unavailable")}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <header className="space-y-1">
            <h1 className="page-title wrap-anywhere">{data.athlete.name}</h1>
            <p className="text-sm wrap-anywhere text-muted-foreground">
              {data.team.name} · {text("shared")}
            </p>
          </header>
          {notice && (
            <p role="status" className="rounded-lg bg-accent p-3 font-medium">
              {notice}
            </p>
          )}
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {data.athlete.readiness ? (
              <ReadinessSummary assessment={data.athlete.readiness} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2>{text("readiness")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ReadinessBadge status={data.athlete.status} />
                </CardContent>
              </Card>
            )}
            <div className="min-w-0 space-y-4">
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2>{text("alerts")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.alerts.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {text("noAlerts")}
                    </p>
                  ) : (
                    <ul className="divide-y">
                      {prioritize(data.alerts).map((alert) => (
                        <li
                          key={alert.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0"
                        >
                          <div className="min-w-0 space-y-1 wrap-anywhere">
                            <ReadinessBadge status={alert.status} />
                            <p className="text-sm">{alert.reason}</p>
                          </div>
                          {alert.acknowledged ? (
                            <span className="flex items-center gap-1 text-sm font-medium">
                              <CheckCheck aria-hidden className="size-4" />
                              {text("acknowledged")}
                            </span>
                          ) : (
                            <Button
                              variant="outline"
                              className="min-h-11"
                              onClick={() => open({ kind: "ack", alert })}
                            >
                              {text("acknowledge")}
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2>{text("actionTitle")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="min-h-11"
                    onClick={() => open({ kind: "record" })}
                  >
                    <ClipboardPenLine aria-hidden />
                    {text("record")}
                  </Button>
                  {data.actions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {text("noActions")}
                    </p>
                  ) : (
                    <ul className="divide-y">
                      {data.actions.map((item) => (
                        <li key={item.id} className="space-y-1 py-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-1">
                            <strong>
                              {text(
                                item.kind === "adjustment"
                                  ? "adjustment"
                                  : "followUp",
                              )}
                            </strong>
                            <time
                              dateTime={item.recordedAt}
                              className="text-xs text-muted-foreground"
                            >
                              {dateTime.format(new Date(item.recordedAt))}
                            </time>
                          </div>
                          <p className="wrap-anywhere whitespace-pre-wrap">
                            {item.note}
                          </p>
                          {item.followUpDate && (
                            <p className="text-sm">
                              {text("due")} ·{" "}
                              <time dateTime={item.followUpDate}>
                                {item.followUpDate}
                              </time>
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card as="section">
                <CardHeader>
                  <CardTitle>
                    <h2>{text("compliance")}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CoverageDetails
                    coverage={data.athlete.coverage}
                    checkIn={data.athlete.checkIn}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <AnalyticsChart
              title={analytics("ewma")}
              help={analytics("ewmaHelp")}
              series={[
                {
                  key: "load",
                  label: analytics("daily") + " (AU)",
                  color: "var(--chart-2)",
                },
                {
                  key: "acute",
                  label: analytics("acute"),
                  color: "var(--primary)",
                },
                {
                  key: "chronic",
                  label: analytics("chronic"),
                  color: "var(--chart-3)",
                  dashed: true,
                },
              ]}
              rows={data.trends.map((row) => ({
                date: row.date,
                cells: {
                  load: chart(row.load),
                  acute: chart(row.acute),
                  chronic: chart(row.chronic),
                },
              }))}
            />
            <AnalyticsChart
              title={analytics("wellness")}
              help={analytics("wellnessHelp")}
              domain={[0, 100]}
              series={[
                {
                  key: "wellness",
                  label: text("overallWellness"),
                  color: "var(--primary)",
                },
              ]}
              rows={data.trends.map((row) => ({
                date: row.date,
                cells: { wellness: chart(row.wellness) },
              }))}
            />
          </div>
          {dialog && (
            <ReviewDialog
              scope={scope}
              dialog={dialog}
              saving={saving}
              error={error}
              submit={submit}
              close={() => setDialog(undefined)}
            />
          )}
        </>
      )}
    </div>
  );
}

function ReviewDialog({
  dialog,
  scope,
  saving,
  error,
  submit,
  close,
}: {
  dialog: DialogState;
  scope: ReviewScope;
  saving: boolean;
  error: string;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  close: () => void;
}) {
  const { copy, locale } = useLocale();
  const text = coachCopy(locale);
  const id = "coach-note-" + scope.athleteId;
  return (
    <Dialog
      title={text(dialog.kind === "ack" ? "acknowledge" : "record")}
      busy={saving}
      onClose={close}
    >
      <form className="space-y-4" onSubmit={submit}>
        {dialog.kind === "ack" ? (
          <>
            <p>{text("acknowledgeHelp")}</p>
            <p className="wrap-anywhere">{dialog.alert.reason}</p>
          </>
        ) : (
          <>
            <div className="space-y-1">
              <Label htmlFor="coaching-kind">{text("actionTitle")}</Label>
              <select
                id="coaching-kind"
                name="kind"
                className="h-11 w-full rounded-lg border border-input bg-card px-2"
                disabled={saving}
              >
                <option value="adjustment">{text("adjustment")}</option>
                <option value="follow_up">{text("followUp")}</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor={id}>{text("notes")}</Label>
              <p id={id + "-privacy"} className="text-xs text-muted-foreground">
                {text("privateNote")}
              </p>
              <textarea
                id={id}
                name="note"
                rows={3}
                maxLength={1000}
                required
                disabled={saving}
                aria-describedby={id + "-privacy"}
                className="w-full rounded-lg border border-input bg-card p-2.5 text-base"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="review-follow-up">
                {text("followUpDate")} · {copy.optional}
              </Label>
              <Input
                type="date"
                id="review-follow-up"
                name="follow_up"
                disabled={saving}
              />
            </div>
          </>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={close}
          >
            {copy.cancelTeam}
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? copy.loading
              : dialog.kind === "ack"
                ? text("acknowledge")
                : copy.save}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
