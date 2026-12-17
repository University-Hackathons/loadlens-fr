"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { wellnessCopy } from "./copy";
import { CheckInForm } from "./form";
import { WellnessHistory } from "./history";
import { getToday, listCheckIns, saveCheckIn } from "./actions";
import type { FormValues } from "./schema";

type Attempt = { signature: string; id: string };

export function WellnessDashboard({ athleteId }: { athleteId: string }) {
  const { locale, copy } = useLocale();
  const text = wellnessCopy(locale);
  const cache = useQueryClient();
  const key = ["wellness", athleteId] as const;
  const todayKey = [...key, "today"] as const;
  const [editingDate, setEditingDate] = useState<string>();
  const [savedDate, setSavedDate] = useState<string>();
  const [error, setError] = useState<"dayChanged" | "saveError">();
  const [days, setDays] = useState<7 | 30>(7);
  const attempt = useRef<Attempt | null>(null);
  const busy = useRef(false);
  const today = useQuery({
    queryKey: todayKey,
    queryFn: getToday,
    refetchInterval: 60_000,
    staleTime: 0,
    gcTime: 0,
  });
  const date = today.data?.wellness_date;
  const record = today.data?.record;
  const history = useQuery({
    queryKey: [...key, "history", date],
    queryFn: () => listCheckIns(date!, 30),
    enabled: !!date,
    gcTime: 0,
  });
  const mutation = useMutation({
    mutationFn: ({
      values,
      day,
      id,
    }: {
      values: FormValues;
      day: string;
      id: string;
    }) => saveCheckIn(values, day, id),
    retry: false,
  });
  async function submit(values: FormValues) {
    if (!date || busy.current) return;
    busy.current = true;
    setError(undefined);
    setSavedDate(undefined);
    const signature = JSON.stringify([date, values]);
    if (attempt.current?.signature !== signature)
      attempt.current = { signature, id: crypto.randomUUID() };
    try {
      const result = await mutation.mutateAsync({
        values,
        day: date,
        id: attempt.current.id,
      });
      if (result.error) {
        setError(result.error);
        if (result.error === "dayChanged")
          void cache.invalidateQueries({ queryKey: key });
        return;
      }
      cache.setQueryData(todayKey, {
        wellness_date: date,
        record: result.record,
      });
      setSavedDate(date);
      setEditingDate(undefined);
      attempt.current = null;
      void cache.invalidateQueries({ queryKey: key });
      void cache.invalidateQueries({ queryKey: ["load-analytics", athleteId] });
      void cache.invalidateQueries({ queryKey: ["readiness", athleteId] });
    } catch {
      setError("saveError");
    } finally {
      busy.current = false;
    }
  }
  const formVisible = !record || editingDate === date;
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "full",
    timeZone: "Asia/Colombo",
  });
  const loading = (
    <div role="status" aria-label={copy.loading}>
      <Skeleton className="h-36" />
    </div>
  );
  function failed(retry: () => void) {
    return (
      <div className="space-y-2">
        <p role="alert">{text("loadError")}</p>
        <Button variant="outline" onClick={retry}>
          {copy.retryTeams}
        </Button>
      </div>
    );
  }
  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <Card as="section">
        <CardHeader>
          <h1 className="page-title">{text("title")}</h1>
        </CardHeader>
        <CardContent className="space-y-4">
          {today.isPending ? (
            loading
          ) : today.isError || !date ? (
            failed(() => void today.refetch())
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
                <time dateTime={date} className="text-muted-foreground">
                  {format.format(new Date(date + "T00:00:00Z"))}
                </time>
                <span
                  data-testid="wellness-status"
                  className="flex items-center gap-1 font-medium"
                >
                  {record ? (
                    <CheckCircle2 className="size-4 text-primary" />
                  ) : (
                    <CircleDashed className="size-4" />
                  )}
                  {text(record ? "complete" : "incomplete")}
                </span>
              </div>
              {savedDate === date && (
                <p
                  role="status"
                  className="rounded-lg bg-accent p-3 font-medium"
                >
                  {text("saved")}
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive"
                >
                  {text(error)}
                </p>
              )}
              {formVisible ? (
                <CheckInForm
                  key={date}
                  existing={record ?? undefined}
                  busy={mutation.isPending}
                  submit={(values) => void submit(values)}
                  cancel={
                    record
                      ? () => {
                          setEditingDate(undefined);
                          setError(undefined);
                        }
                      : undefined
                  }
                />
              ) : (
                <Button
                  className="min-h-12 w-full"
                  onClick={() => {
                    setEditingDate(date);
                    setSavedDate(undefined);
                  }}
                >
                  {text("edit")}
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
      {date &&
        (history.isPending ? (
          <Card>
            <CardContent>{loading}</CardContent>
          </Card>
        ) : history.isError ? (
          <Card>
            <CardContent>{failed(() => void history.refetch())}</CardContent>
          </Card>
        ) : (
          <WellnessHistory
            date={date}
            days={days}
            setDays={setDays}
            entries={history.data.items}
          />
        ))}
    </div>
  );
}
