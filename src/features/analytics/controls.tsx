"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { analyticsCopy } from "./copy";

const date = z.iso.date();

export type DateRange = { start: string; end: string };

export function rangeLength({ start, end }: DateRange) {
  return (
    (Date.parse(end + "T00:00:00Z") - Date.parse(start + "T00:00:00Z")) /
      86_400_000 +
    1
  );
}

export function RangeSelector({
  initial,
  today,
  maxDays,
  apply,
}: {
  initial: DateRange;
  today: string;
  maxDays: number;
  apply: (range: DateRange) => void;
}) {
  const text = analyticsCopy(useLocale().locale);
  const [invalid, setInvalid] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const start = date.safeParse(fields.get("start"));
    const end = date.safeParse(fields.get("end"));
    if (!start.success || !end.success) {
      setInvalid(true);
      return;
    }
    const next = { start: start.data, end: end.data };
    if (
      end.data > today ||
      rangeLength(next) < 1 ||
      rangeLength(next) > maxDays
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    apply(next);
  }
  return (
    <Card>
      <CardContent>
        <form
          onSubmit={submit}
          noValidate
          className="grid min-w-0 grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
        >
          <div className="min-w-0 space-y-1">
            <Label htmlFor="analytics-start">{text("start")}</Label>
            <Input
              id="analytics-start"
              name="start"
              type="date"
              defaultValue={initial.start}
              max={today}
            />
          </div>
          <div className="min-w-0 space-y-1">
            <Label htmlFor="analytics-end">{text("end")}</Label>
            <Input
              id="analytics-end"
              name="end"
              type="date"
              defaultValue={initial.end}
              max={today}
            />
          </div>
          <Button type="submit" className="col-span-2 min-h-11 sm:col-span-1">
            {text("apply")}
          </Button>
          {invalid && (
            <p role="alert" className="col-span-full text-sm text-destructive">
              {text("invalidRange")} ({maxDays})
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

export function RestControl({
  today,
  save,
  busy,
  error,
}: {
  today: string;
  save: (date: string) => Promise<boolean>;
  busy: boolean;
  error?: string;
}) {
  const { locale, copy } = useLocale();
  const text = analyticsCopy(locale);
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [day, setDay] = useState(today);
  const valid = date.safeParse(day).success && day <= today;
  function openForm() {
    setDay(today);
    setChecked(false);
    setOpen(true);
  }
  return (
    <>
      <Button
        size="sm"
        className="min-h-11"
        variant="outline"
        onClick={openForm}
      >
        <CalendarDays />
        {text("rest")}
      </Button>
      {open && (
        <Dialog title={text("rest")} busy={busy} onClose={() => setOpen(false)}>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (valid && checked && !busy && (await save(day)))
                setOpen(false);
            }}
          >
            <div className="space-y-1">
              <Label htmlFor="rest-day">{text("date")}</Label>
              <Input
                id="rest-day"
                type="date"
                max={today}
                value={day}
                disabled={busy}
                onChange={(e) => {
                  setDay(e.target.value);
                  setChecked(false);
                }}
              />
            </div>
            <Label className="flex min-h-11 items-start gap-2 leading-5">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0"
                checked={checked}
                disabled={busy}
                onChange={(e) => setChecked(e.target.checked)}
              />
              {text("restHelp")}
            </Label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                {copy.cancelTeam}
              </Button>
              <Button type="submit" disabled={!valid || !checked || busy}>
                {busy ? copy.loading : text("restConfirm")}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
