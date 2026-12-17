"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { getReadiness, getReadinessHistory } from "./actions";
import { presentAssessment } from "./adapter";
import { ReadinessHistory, ReadinessSummary } from "./components";
import { readinessCopy } from "./copy";

export function AthleteReadiness({
  athleteId,
  compact = false,
}: {
  athleteId: string;
  compact?: boolean;
}) {
  const { copy, locale } = useLocale();
  const text = readinessCopy(locale);
  const key = ["readiness", athleteId] as const;
  const assessment = useQuery({
    queryKey: [...key, "today"],
    queryFn: getReadiness,
    gcTime: 0,
    staleTime: 0,
    refetchInterval: 60_000,
  });
  const history = useQuery({
    queryKey: [...key, "history"],
    queryFn: () => getReadinessHistory(),
    enabled: !compact,
    gcTime: 0,
    staleTime: 0,
  });
  const details = (
    <Link
      className={buttonVariants({ variant: "outline", className: "min-h-11" })}
      href="/athlete/readiness"
    >
      {text("history")}
    </Link>
  );
  function placeholder(title: string, pending: boolean, retry: () => void) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>{title}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pending ? (
            <div role="status" aria-label={copy.loading}>
              <Skeleton className="h-20" />
            </div>
          ) : (
            <div className="space-y-2">
              <p role="alert">{text("loadError")}</p>
              <Button variant="outline" onClick={retry}>
                {copy.retryTeams}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }
  return (
    <div
      className={
        compact
          ? "w-full max-w-2xl space-y-4"
          : "mx-auto grid w-full max-w-6xl min-w-0 items-start gap-4 xl:grid-cols-2"
      }
    >
      {assessment.isPending || assessment.isError || !assessment.data ? (
        placeholder(
          text("title"),
          assessment.isPending,
          () => void assessment.refetch(),
        )
      ) : (
        <ReadinessSummary
          assessment={presentAssessment(assessment.data, locale)}
          compact={compact}
          footer={compact ? details : undefined}
        />
      )}
      {!compact &&
        (history.isPending || history.isError || !history.data ? (
          placeholder(
            text("history"),
            history.isPending,
            () => void history.refetch(),
          )
        ) : (
          <ReadinessHistory
            assessments={[...history.data.items]
              .sort((a, b) => b.day.localeCompare(a.day))
              .map((item) => presentAssessment(item, locale))}
          />
        ))}
    </div>
  );
}
