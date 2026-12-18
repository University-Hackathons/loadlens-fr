"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import type { Member, Venue } from "@/features/teams/schema";
import { trainingCopy } from "@/features/training-log/copy";
import { activities, type Activity } from "@/features/training-log/schema";
import { plannerCopy } from "./copy";
import {
  estimatedLoad,
  planDraft,
  toSessionAt,
  type Assignment,
  type PlanDraft,
  type PlanRecord,
} from "./model";
import { PlannerHeat, WorkloadPreview } from "./preview";
import { buildInput, type PlannerInput } from "./schema";
import { cancelSession, previewSession, saveSession } from "./actions";

const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2";

export function SessionEditor({
  coachId,
  teamId,
  date,
  existing,
  venues,
  members,
  close,
  saved,
}: {
  coachId: string;
  teamId: string;
  date: string;
  existing?: PlanRecord;
  venues: Venue[];
  members: Member[];
  close: () => void;
  saved: (plan: PlanRecord) => void;
}) {
  const { locale, copy } = useLocale();
  const text = plannerCopy(locale);
  const training = trainingCopy(locale).text;
  const [draft, change] = useState(() =>
    planDraft(
      date,
      venues[0]?.id ?? "",
      existing,
      existing?.timezone ??
        venues.find((venue) => venue.id === existing?.venue_id)?.timezone,
    ),
  );
  const [search, searchAthlete] = useState("");
  const [error, setError] = useState<"invalid" | "error" | "stale">();
  const [confirm, setConfirm] = useState(false);
  const [previewKey, setPreviewKey] = useState("");
  const busy = useRef(false);
  const preview = useMutation({
    mutationFn: (input: PlannerInput) =>
      previewSession(teamId, input, existing?.id),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: (input: {
      form: PlannerInput;
      status: "draft" | "scheduled";
    }) => saveSession(teamId, input.form, input.status, existing?.id),
    retry: false,
  });
  const cancellation = useMutation({
    mutationFn: () => cancelSession(teamId, existing!.id),
    retry: false,
  });
  const zone = venues.find((venue) => venue.id === draft.venue_id)?.timezone;
  const start = zone ? toSessionAt(draft, zone) : null;
  const input = buildInput(draft, start);
  const signature = JSON.stringify(input);
  const readOnly =
    existing?.status === "completed" || existing?.status === "cancelled";
  const saving = mutation.isPending || cancellation.isPending;
  const active = members.filter((member) => member.status === "active");
  const visible = active.filter((member) =>
    member.display_name
      .toLocaleLowerCase(locale)
      .includes(search.trim().toLocaleLowerCase(locale)),
  );
  const set = <K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) =>
    change((previous) => ({ ...previous, [key]: value }));
  const blank = (id: string): Assignment => ({
    athlete_id: id,
    duration_minutes: null,
    rpe: null,
  });
  const toggle = (id: string) =>
    change((previous) => ({
      ...previous,
      athletes: previous.athletes.some((item) => item.athlete_id === id)
        ? previous.athletes.filter((item) => item.athlete_id !== id)
        : [...previous.athletes, blank(id)],
    }));
  function adjust(
    id: string,
    key: "duration_minutes" | "rpe",
    value: number | null,
  ) {
    change((previous) => ({
      ...previous,
      athletes: previous.athletes.map((item) =>
        item.athlete_id === id ? { ...item, [key]: value } : item,
      ),
    }));
  }
  async function update() {
    if (!input || !input.assignments.length) {
      setError("invalid");
      return;
    }
    setError(undefined);
    setPreviewKey(signature);
    await preview.mutateAsync(input).catch(() => undefined);
  }
  async function commit(status: "draft" | "scheduled") {
    if (busy.current) return;
    if (!input || (status === "scheduled" && input.assignments.length === 0)) {
      setError("invalid");
      return;
    }
    busy.current = true;
    setError(undefined);
    try {
      saved(await mutation.mutateAsync({ form: input, status }));
    } catch {
      setError("error");
    } finally {
      busy.current = false;
    }
  }
  async function cancel() {
    if (busy.current) return;
    busy.current = true;
    setError(undefined);
    try {
      saved(await cancellation.mutateAsync());
    } catch {
      setError("error");
    } finally {
      busy.current = false;
    }
  }
  const load = estimatedLoad(draft.duration_minutes, draft.rpe);
  return (
    <div className="space-y-4" id="session-editor">
      <Card as="section">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>
              <h2>
                {text(existing ? "edit" : "create")}
                {existing && " · " + text(existing.status)}
              </h2>
            </CardTitle>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={close}
            >
              {copy.close}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <fieldset disabled={saving || readOnly} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="plan-title">{text("sessionTitle")}</Label>
                <Input
                  id="plan-title"
                  value={draft.title}
                  maxLength={160}
                  onChange={(event) => set("title", event.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="plan-venue">{text("venue")}</Label>
                <select
                  id="plan-venue"
                  className={selectClass}
                  value={draft.venue_id}
                  onChange={(event) => set("venue_id", event.target.value)}
                >
                  {!venues.some((venue) => venue.id === draft.venue_id) && (
                    <option value="">{text("missing")}</option>
                  )}
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="plan-date">{text("date")}</Label>
                <Input
                  id="plan-date"
                  type="date"
                  value={draft.date}
                  onChange={(event) => set("date", event.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="plan-time">{text("time")}</Label>
                <Input
                  id="plan-time"
                  type="time"
                  value={draft.time}
                  onChange={(event) => set("time", event.target.value)}
                />
                <p className="text-xs text-muted-foreground">{zone}</p>
              </div>
              <div className="space-y-1">
                <Label htmlFor="plan-activity">{text("activity")}</Label>
                <select
                  id="plan-activity"
                  className={selectClass}
                  value={draft.activity}
                  onChange={(event) =>
                    set("activity", event.target.value as Activity)
                  }
                >
                  {activities.map((activity) => (
                    <option key={activity} value={activity}>
                      {training(activity)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="plan-duration">{text("duration")}</Label>
                  <Input
                    id="plan-duration"
                    type="number"
                    min={1}
                    max={720}
                    value={
                      Number.isFinite(draft.duration_minutes)
                        ? draft.duration_minutes
                        : ""
                    }
                    onChange={(event) =>
                      set("duration_minutes", event.target.valueAsNumber)
                    }
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="plan-rpe">{text("effort")}</Label>
                  <Input
                    id="plan-rpe"
                    type="number"
                    min={0}
                    max={10}
                    value={Number.isFinite(draft.rpe) ? draft.rpe : ""}
                    onChange={(event) => set("rpe", event.target.valueAsNumber)}
                  />
                </div>
              </div>
            </div>
            <p
              aria-live="polite"
              className="rounded-md bg-accent p-3 text-sm font-semibold"
            >
              {text("estimated")} ·{" "}
              {load === null ? text("missing") : load + " AU"}
            </p>
            <div className="space-y-3">
              <h3 className="font-medium">
                {text("athletes")} · {draft.athletes.length}
              </h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    set(
                      "athletes",
                      active.map(
                        (item) =>
                          draft.athletes.find(
                            (selected) =>
                              selected.athlete_id === item.athlete_id,
                          ) ?? blank(item.athlete_id),
                      ),
                    )
                  }
                >
                  {text("selectAll")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => set("athletes", [])}
                >
                  {text("clear")}
                </Button>
              </div>
              <Label htmlFor="plan-athlete-search">{text("search")}</Label>
              <Input
                id="plan-athlete-search"
                type="search"
                value={search}
                onChange={(event) => searchAthlete(event.target.value)}
              />
              {!active.length && (
                <p className="text-muted-foreground">{text("noAthletes")}</p>
              )}
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {visible.map((member) => (
                  <label
                    key={member.athlete_id}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded border px-3"
                  >
                    <input
                      type="checkbox"
                      className="size-5 accent-primary"
                      checked={draft.athletes.some(
                        (item) => item.athlete_id === member.athlete_id,
                      )}
                      onChange={() => toggle(member.athlete_id)}
                    />
                    <span className="wrap-anywhere">{member.display_name}</span>
                  </label>
                ))}
              </div>
            </div>
            {!!draft.athletes.length && (
              <div className="space-y-2">
                <h3 className="font-medium">{text("adjustment")}</h3>
                {draft.athletes.map((item) => {
                  const name =
                    active.find(
                      (member) => member.athlete_id === item.athlete_id,
                    )?.display_name ?? text("missing");
                  const load = estimatedLoad(
                    item.duration_minutes ?? draft.duration_minutes,
                    item.rpe ?? draft.rpe,
                  );
                  return (
                    <div
                      key={item.athlete_id}
                      className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                        <p className="font-medium wrap-anywhere">{name}</p>
                        <span className="text-sm">
                          {load === null ? text("missing") : load + " AU"}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={"duration-" + item.athlete_id}>
                          {text("duration")} · {name}
                        </Label>
                        <Input
                          id={"duration-" + item.athlete_id}
                          type="number"
                          min={1}
                          max={720}
                          placeholder={String(draft.duration_minutes)}
                          value={item.duration_minutes ?? ""}
                          onChange={(event) =>
                            adjust(
                              item.athlete_id,
                              "duration_minutes",
                              event.target.value === ""
                                ? null
                                : event.target.valueAsNumber,
                            )
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={"rpe-" + item.athlete_id}>
                          {text("effort")} · {name}
                        </Label>
                        <Input
                          id={"rpe-" + item.athlete_id}
                          type="number"
                          min={0}
                          max={10}
                          placeholder={String(draft.rpe)}
                          value={item.rpe ?? ""}
                          onChange={(event) =>
                            adjust(
                              item.athlete_id,
                              "rpe",
                              event.target.value === ""
                                ? null
                                : event.target.valueAsNumber,
                            )
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {text(error)}
            </p>
          )}
        </CardContent>
      </Card>
      {start && draft.venue_id && (
        <PlannerHeat
          key={draft.venue_id + start}
          coachId={coachId}
          teamId={teamId}
          venueId={draft.venue_id}
          start={start}
        />
      )}
      {!readOnly && (
        <WorkloadPreview
          preview={preview.data ?? null}
          members={active}
          changed={!!previewKey && signature !== previewKey}
          pending={preview.isPending}
          failed={preview.isError}
          update={() => void update()}
        />
      )}
      {!readOnly && (
        <div className="flex flex-wrap gap-2">
          {(!existing || existing.status === "draft") && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={saving}
              onClick={() => void commit("draft")}
            >
              {text("saveDraft")}
            </Button>
          )}
          <Button
            type="button"
            className="min-h-11"
            disabled={saving}
            onClick={() => void commit("scheduled")}
          >
            {saving
              ? copy.loading
              : existing?.status === "scheduled"
                ? copy.save
                : text("schedule")}
          </Button>
          {existing && (
            <Button
              type="button"
              variant="destructive"
              disabled={saving}
              className="min-h-11"
              onClick={() => setConfirm(true)}
            >
              {text("cancelSession")}
            </Button>
          )}
        </div>
      )}
      {confirm && (
        <Dialog
          title={text("cancelSession")}
          busy={saving}
          onClose={() => setConfirm(false)}
        >
          <p>{text("confirmCancel")}</p>
          {error && <p role="alert">{text(error)}</p>}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={saving}
              onClick={() => setConfirm(false)}
            >
              {copy.close}
            </Button>
            <Button
              variant="destructive"
              disabled={saving}
              onClick={() => void cancel()}
            >
              {text("cancelSession")}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
