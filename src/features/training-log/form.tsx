"use client";

import { useTranslations } from "next-intl";

import { useRef, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { trainingCopy } from "./copy";
import {
  activities,
  colomboInput,
  formSchema,
  fromColomboInput,
  type FormValues,
  type Plan,
  type TrainingLog,
} from "./schema";
import { saveLog } from "./actions";
import type { TrainingPayload } from "@/features/offline/model";

export const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2.5 text-base focus-visible:outline-2 focus-visible:outline-ring md:text-sm";
const durations = [15, 30, 45, 60, 90];
const effortValues = Array.from({ length: 11 }, (_, i) => i);

export function SessionForm({
  existing,
  plans,
  planError,
  saved,
  busyChanged,
  offlineSave,
}: {
  existing?: TrainingLog;
  plans: Plan[];
  planError: boolean;
  saved: (log: TrainingLog) => void;
  busyChanged?: (busy: boolean) => void;
  offlineSave?: (payload: TrainingPayload, id: string) => Promise<void>;
}) {
  const { locale, copy } = useLocale();
  const messages = useTranslations("common");
  const { text, efforts } = trainingCopy(locale);
  const [error, setError] = useState<
    "trainingInvalid" | "trainingMissing" | "trainingError"
  >();
  const pending = useRef(false);
  const ticket = useRef<{
    id: string;
    values: FormValues;
    teamId: string | null;
  } | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      activity: existing?.activity ?? "practice",
      duration_minutes: existing?.duration_minutes,
      rpe: existing?.rpe,
      session_at: colomboInput(
        existing ? new Date(existing.session_at) : new Date(),
      ),
      notes: existing?.notes ?? "",
      planned_session_id: existing?.planned_session_id ?? "",
    },
  });
  const duration = useWatch({
    name: "duration_minutes",
    control: form.control,
  });
  const rpe = useWatch({ name: "rpe", control: form.control });
  const planId = useWatch({
    name: "planned_session_id",
    control: form.control,
  });
  const selectedPlan = plans.find((plan) => plan.id === planId);
  const validLoad =
    Number.isInteger(duration) &&
    duration >= 1 &&
    duration <= 720 &&
    Number.isInteger(rpe) &&
    rpe >= 0 &&
    rpe <= 10;
  const { errors } = form.formState;
  const mutation = useMutation({
    mutationFn: saveLogFields,
    retry: false,
    networkMode: offlineSave ? "always" : "online",
  });
  async function saveLogFields(values: FormValues) {
    let target: Parameters<typeof saveLog>[1];
    let teamId =
      (values.planned_session_id
        ? (plans.find((plan) => plan.id === values.planned_session_id)
            ?.team_id ??
          (values.planned_session_id === existing?.planned_session_id
            ? existing.team_id
            : null))
        : existing?.team_id) ?? null;
    if (existing) {
      target = { id: existing.id };
    } else {
      ticket.current ??= { id: crypto.randomUUID(), values, teamId };
      teamId = ticket.current.teamId;
      values = ticket.current.values;
      target = { idempotency_id: ticket.current.id };
    }
    const timestamp =
      existing &&
      values.session_at === colomboInput(new Date(existing.session_at))
        ? existing.session_at
        : fromColomboInput(values.session_at);
    if (offlineSave && !existing && "idempotency_id" in target && timestamp) {
      await offlineSave(
        {
          activity: values.activity,
          duration_minutes: values.duration_minutes,
          rpe: values.rpe,
          session_at: timestamp,
        },
        target.idempotency_id,
      );
      return { queued: true } as const;
    }
    return saveLog(
      {
        ...values,
        session_at: timestamp,
        notes: values.notes || null,
        planned_session_id: values.planned_session_id || null,
        team_id: teamId,
      },
      target,
    );
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    if (pending.current) {
      event.preventDefault();
      return;
    }
    void form.handleSubmit(
      async (values) => {
        if (pending.current) return;
        pending.current = true;
        busyChanged?.(true);
        setError(undefined);
        try {
          const result = await mutation.mutateAsync(values);
          if ("queued" in result) return;
          if (result.error) {
            if (result.error === "trainingInvalid") ticket.current = null;
            setError(result.error);
            return;
          }
          saved(result.log);
        } catch {
          setError("trainingError");
        } finally {
          pending.current = false;
          busyChanged?.(false);
        }
      },
      () => setError("trainingInvalid"),
    )(event);
  }
  const disabled = mutation.isPending || form.formState.isSubmitting;
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <fieldset
        disabled={disabled || (!existing && error === "trainingError")}
        className="min-w-0 space-y-5"
      >
        <div className="space-y-2">
          <Label htmlFor="log-duration">{text("duration")}</Label>
          <Input
            id="log-duration"
            type="number"
            inputMode="numeric"
            min={1}
            max={720}
            aria-invalid={!!errors.duration_minutes}
            {...form.register("duration_minutes", { valueAsNumber: true })}
          />
          <div className="grid grid-cols-5 gap-1.5">
            {durations.map((value) => (
              <Button
                key={value}
                type="button"
                variant={duration === value ? "default" : "outline"}
                aria-pressed={duration === value}
                onClick={() =>
                  form.setValue("duration_minutes", value, {
                    shouldValidate: true,
                  })
                }
                className="min-h-11 px-1"
              >
                {value}
              </Button>
            ))}
          </div>
        </div>
        <fieldset className="min-w-0 space-y-2" aria-invalid={!!errors.rpe}>
          <legend className="mb-1 text-sm font-medium">{text("effort")}</legend>
          <div className="grid grid-cols-6 gap-1.5">
            {effortValues.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  className="peer sr-only"
                  type="radio"
                  aria-label={value + " · " + efforts[value]}
                  checked={rpe === value}
                  onChange={() =>
                    form.setValue("rpe", value, { shouldValidate: true })
                  }
                  name="rpe"
                />
                <span className="flex min-h-11 items-center justify-center rounded-lg border bg-card font-medium peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  {value}
                </span>
              </label>
            ))}
          </div>
          <p className="min-h-5 text-sm text-muted-foreground">
            {Number.isInteger(rpe) ? efforts[rpe] : text("chooseEffort")}
          </p>
        </fieldset>
        <div className="space-y-2">
          <Label htmlFor="log-activity">{text("activityType")}</Label>
          <select
            id="log-activity"
            className={selectClass}
            {...form.register("activity")}
          >
            {activities.map((value) => (
              <option key={value} value={value}>
                {text(value)}
              </option>
            ))}
          </select>
        </div>
        <details
          className="rounded-lg border px-3 py-1"
          open={
            existing || errors.session_at || errors.notes ? true : undefined
          }
        >
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-medium">
            <span>
              {text("sessionTime").split(" (")[0]}{" "}
              {!offlineSave && " · " + text("trainingNotes")}
            </span>
            <ChevronDown className="size-4 shrink-0" />
          </summary>
          <div className="space-y-3 pb-3">
            <div className="space-y-1">
              <Label htmlFor="log-time">{text("sessionTime")}</Label>
              <Input
                id="log-time"
                type="datetime-local"
                aria-invalid={!!errors.session_at}
                {...form.register("session_at")}
              />
            </div>
            {!offlineSave && (
              <div className="space-y-1">
                <Label htmlFor="log-plan">
                  {text("plan")} · {copy.optional}
                </Label>
                <select
                  id="log-plan"
                  className={selectClass}
                  {...form.register("planned_session_id")}
                >
                  <option value="">{text("noPlan")}</option>
                  {existing?.planned_session_id &&
                    !plans.some(
                      (plan) => plan.id === existing.planned_session_id,
                    ) && (
                      <option value={existing.planned_session_id}>
                        {text("linkedPlan")}
                      </option>
                    )}
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.title} · {format.format(new Date(plan.session_at))}
                    </option>
                  ))}
                </select>
                {selectedPlan?.duration_minutes != null &&
                  selectedPlan.expected_rpe != null && (
                    <p className="text-xs text-muted-foreground">
                      {text("prescribed")} ·{" "}
                      {messages("durationMinutes", {
                        count: selectedPlan.duration_minutes,
                      })}
                      · RPE {selectedPlan.expected_rpe}
                    </p>
                  )}
                {(selectedPlan?.team_id ||
                  (existing?.team_id &&
                    (!planId || planId === existing.planned_session_id))) && (
                  <p className="text-sm text-muted-foreground">
                    {text("sharedPlan")}
                  </p>
                )}
                {planError && (
                  <p className="text-muted-foreground">
                    {text("planUnavailable")}
                  </p>
                )}
              </div>
            )}
            {!offlineSave && (
              <div className="space-y-1">
                <Label htmlFor="log-notes">
                  {text("trainingNotes")} · {copy.optional}
                </Label>
                <textarea
                  id="log-notes"
                  rows={2}
                  maxLength={1000}
                  aria-invalid={!!errors.notes}
                  className="w-full rounded-lg border border-input bg-card p-2.5 text-base focus-visible:outline-2 focus-visible:outline-ring"
                  {...form.register("notes")}
                />
              </div>
            )}
          </div>
        </details>
      </fieldset>
      <div className="space-y-2 rounded-lg border bg-card p-3">
        <output
          aria-live="polite"
          className="flex items-center justify-between gap-2 text-sm"
        >
          <span>{text("sessionLoad")}</span>
          <strong className="text-lg tabular-nums">
            {validLoad ? duration * rpe + " " + text("units") : "—"}
          </strong>
        </output>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {text(error)}
          </p>
        )}
        <Button type="submit" className="min-h-12 w-full" disabled={disabled}>
          <Check />
          {disabled ? copy.loading : text("saveLog")}
        </Button>
      </div>
    </form>
  );
}
