"use client";

import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { scales, wellnessCopy } from "./copy";
import {
  formSchema,
  metrics,
  type Entry,
  type FormInput,
  type FormValues,
} from "./schema";

export function CheckInForm({
  existing,
  busy,
  submit,
  cancel,
  offline = false,
}: {
  existing?: Entry;
  offline?: boolean;
  busy: boolean;
  submit: (values: FormValues) => void;
  cancel?: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = wellnessCopy(locale);
  const id = useId();
  const [invalid, setInvalid] = useState(false);
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: existing
      ? {
          sleep_quality: String(
            existing.sleep_quality,
          ) as FormInput["sleep_quality"],
          muscle_soreness: String(
            existing.muscle_soreness,
          ) as FormInput["muscle_soreness"],
          fatigue: String(existing.fatigue),
          stress: String(existing.stress),
          mood: String(existing.mood),
          notes: existing.notes ?? "",
        }
      : { notes: "" },
  });
  const values = useWatch({ control: form.control });
  const { errors } = form.formState;
  const answered = metrics.filter(
    (metric) => values[metric] !== undefined && values[metric] !== null,
  ).length;
  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={form.handleSubmit(submit, () => setInvalid(true))}
    >
      <fieldset disabled={busy} className="min-w-0 divide-y">
        {metrics.map((metric) => {
          const [low, high] = scales[metric];
          const scaleId = id + "-" + metric;
          return (
            <fieldset
              key={metric}
              aria-describedby={scaleId}
              aria-invalid={!!errors[metric]}
              className="min-w-0 border-border pt-2 pb-3 first:pt-0"
            >
              <legend className="float-left mb-1 block w-full text-sm font-semibold">
                {text(metric)}
              </legend>
              <div className="clear-both grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      {...form.register(metric)}
                      value={value}
                      aria-label={String(value)}
                      className="peer absolute size-full cursor-pointer opacity-0"
                    />
                    <span className="pointer-events-none flex min-h-11 items-center justify-center rounded-lg border bg-card text-base font-medium peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                      {value}
                    </span>
                  </label>
                ))}
              </div>
              <p
                id={scaleId}
                className="mt-1 flex justify-between gap-2 text-xs text-muted-foreground"
              >
                <span>1 · {text(low)}</span>
                <span className="text-right">5 · {text(high)}</span>
              </p>
            </fieldset>
          );
        })}
      </fieldset>
      {!offline && (
        <details
          open={existing?.notes || errors.notes ? true : undefined}
          className="rounded-lg border px-3"
        >
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
            {text("optionalNotes")}
          </summary>
          <div className="space-y-2 pb-3">
            <Label htmlFor={id + "-notes"}>{text("notes")}</Label>
            <p className="text-xs text-muted-foreground" id={id + "-privacy"}>
              {text("privacy")}
            </p>
            <textarea
              rows={2}
              id={id + "-notes"}
              aria-describedby={id + "-privacy"}
              aria-invalid={!!errors.notes}
              disabled={busy}
              maxLength={1000}
              className="w-full rounded-md border bg-card p-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
              {...form.register("notes")}
            />
          </div>
        </details>
      )}
      {invalid && answered < metrics.length && (
        <p role="alert" className="text-sm text-destructive">
          {text("invalid")}
        </p>
      )}
      {errors.notes && (
        <p role="alert" className="text-sm text-destructive">
          {text("notesError")}
        </p>
      )}
      <div className="flex items-center gap-2 rounded-lg bg-card">
        {cancel && (
          <Button
            className="min-h-12"
            type="button"
            variant="outline"
            disabled={busy}
            onClick={cancel}
          >
            {text("cancel")}
          </Button>
        )}
        <Button className="min-h-12 flex-1" type="submit" disabled={busy}>
          {busy ? copy.loading : text("save")}{" "}
          <span aria-hidden="true">· {answered}/5</span>
        </Button>
      </div>
    </form>
  );
}
