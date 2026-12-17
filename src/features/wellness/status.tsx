"use client";

import { CheckCircle2, CircleDashed, CircleHelp } from "lucide-react";
import { useLocale } from "@/i18n/locale";
import { wellnessCopy } from "./copy";

export function TodayWellnessStatus({
  completed,
  date,
  unavailableLabel,
}: {
  completed: boolean | null;
  date?: string;
  unavailableLabel?: string;
}) {
  const { copy, locale } = useLocale();
  const text = wellnessCopy(locale);
  const Icon =
    completed === null ? CircleHelp : completed ? CheckCircle2 : CircleDashed;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      {date && (
        <time dateTime={date} className="text-muted-foreground">
          {new Intl.DateTimeFormat(locale + "-LK", {
            dateStyle: "full",
            timeZone: "UTC",
          }).format(new Date(date + "T00:00:00Z"))}
        </time>
      )}
      <span
        data-testid="wellness-status"
        className="flex items-center gap-1.5 font-medium"
      >
        <Icon
          aria-hidden
          className={completed ? "size-4 text-primary" : "size-4"}
        />
        {completed === null
          ? (unavailableLabel ?? copy.loading)
          : text(completed ? "complete" : "incomplete")}
      </span>
    </div>
  );
}
