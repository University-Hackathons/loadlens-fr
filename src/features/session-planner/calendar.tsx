"use client";

import { useTranslations } from "next-intl";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import type { Venue } from "@/features/teams/schema";
import { sessionTime } from "@/features/heat/model";
import { plannerCopy } from "./copy";
import {
  calendarRange,
  movePeriod,
  type CalendarMode,
  type PlanRecord,
} from "./model";

export function TrainingCalendar({
  date,
  today,
  mode,
  plans,
  venues,
  changeDate,
  changeMode,
  create,
  edit,
}: {
  date: string;
  today: string;
  mode: CalendarMode;
  plans: PlanRecord[];
  venues: Venue[];
  changeDate: (date: string) => void;
  changeMode: (mode: CalendarMode) => void;
  create: (date: string) => void;
  edit: (plan: PlanRecord) => void;
}) {
  const { locale } = useLocale();
  const text = plannerCopy(locale);
  const [selected, select] = useState(date);
  const range = calendarRange(date, mode);
  const selectedDay = range.days.includes(selected) ? selected : date;
  const messages = useTranslations("common");
  const titleFormat = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
  const dayFormat = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "UTC",
    day: "numeric",
    weekday: "short",
  });
  const weekday = new Intl.DateTimeFormat(locale + "-LK", {
    timeZone: "UTC",
    weekday: "short",
  });
  const byDay = new Map<string, PlanRecord[]>();
  for (const plan of plans) {
    const key = sessionTime(plan.timezone, new Date(plan.session_at)).date;
    const bucket = byDay.get(key) ?? [];
    bucket.push(plan);
    byDay.set(key, bucket);
  }
  function sessionItem(plan: PlanRecord) {
    return (
      <button
        type="button"
        key={plan.id}
        onClick={() => edit(plan)}
        className="min-h-11 w-full rounded-md border bg-background p-2 text-left text-sm wrap-anywhere hover:bg-accent"
      >
        <span className="block font-medium">{plan.title}</span>
        <span className="block text-xs text-muted-foreground">
          {new Intl.DateTimeFormat(locale + "-LK", {
            timeZone: plan.timezone,
            timeStyle: "short",
          }).format(new Date(plan.session_at))}{" "}
          · {text(plan.status)}
        </span>
        <span className="block text-xs text-muted-foreground">
          {venues.find((venue) => venue.id === plan.venue_id)?.name ??
            text("missing")}
        </span>
      </button>
    );
  }
  return (
    <Card as="section">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            <h2>{titleFormat.format(new Date(date + "T00:00:00Z"))}</h2>
          </CardTitle>
          <div className="flex flex-wrap gap-1">
            <Button
              variant="outline"
              size="icon"
              className="min-h-11 min-w-11"
              aria-label={text("previous")}
              onClick={() => changeDate(movePeriod(date, mode, -1))}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              onClick={() => changeDate(today)}
            >
              {text("today")}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="min-h-11 min-w-11"
              aria-label={text("next")}
              onClick={() => changeDate(movePeriod(date, mode, 1))}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            {(["week", "month"] as const).map((item) => (
              <Button
                key={item}
                className="min-h-11"
                variant={mode === item ? "default" : "outline"}
                aria-pressed={mode === item}
                onClick={() => changeMode(item)}
              >
                {text(item)}
              </Button>
            ))}
          </div>
          <Button className="min-h-11" onClick={() => create(selectedDay)}>
            <Plus aria-hidden />
            {text("create")}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{text("calendarZone")}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {mode === "month" && (
          <div className="grid grid-cols-7 gap-1">
            {range.days.slice(0, 7).map((day) => (
              <div
                key={day}
                className="truncate text-center text-xs text-muted-foreground"
              >
                {weekday.format(new Date(day + "T00:00:00Z"))}
              </div>
            ))}
            {range.days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => select(day)}
                aria-pressed={day === selectedDay}
                disabled={day.slice(0, 7) !== date.slice(0, 7)}
                aria-label={
                  dayFormat.format(new Date(day + "T00:00:00Z")) +
                  " · " +
                  messages("sessionCount", {
                    count: byDay.get(day)?.length ?? 0,
                  })
                }
                className={
                  "flex min-h-14 min-w-0 flex-col items-center justify-center rounded-md border p-1 sm:min-h-20 " +
                  (day === selectedDay
                    ? "border-primary bg-accent"
                    : "hover:bg-accent") +
                  (day.slice(0, 7) !== date.slice(0, 7)
                    ? " text-muted-foreground"
                    : "")
                }
              >
                <span className="text-sm font-medium">
                  {Number(day.slice(-2))}
                </span>
                {!!byDay.get(day)?.length && (
                  <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
                    {byDay.get(day)?.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
        <div
          className={
            mode === "week" ? "grid gap-2 md:grid-cols-2 xl:grid-cols-7" : ""
          }
        >
          {(mode === "week" ? range.days : [selectedDay]).map((day) => (
            <section
              key={day}
              className="min-w-0 space-y-2 rounded-lg border p-2"
            >
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-sm font-semibold">
                  {dayFormat.format(new Date(day + "T00:00:00Z"))}
                </h3>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={
                    text("create") +
                    " " +
                    dayFormat.format(new Date(day + "T00:00:00Z"))
                  }
                  onClick={() => create(day)}
                >
                  <Plus />
                </Button>
              </div>
              {!byDay.get(day)?.length ? (
                <p className="text-xs text-muted-foreground">{text("empty")}</p>
              ) : (
                byDay.get(day)?.map(sessionItem)
              )}
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
