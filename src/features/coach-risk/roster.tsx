"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ListFilter, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { ReadinessBadge } from "@/features/readiness/components";
import { readinessCopy } from "@/features/readiness/copy";
import type { ReadinessStatus } from "@/features/readiness/model";
import { coachCopy } from "./copy";
import { getCoachDashboard } from "./actions";
import { backendStatus, readRoster, type ApiRoster } from "./schema";
import {
  orderedStatuses,
  prioritize,
  type Coverage,
  type RiskAlert,
  type RiskAthlete,
} from "./model";

export function reviewHref(teamId: string, athleteId: string) {
  return "/coach/teams/" + teamId + "/athletes/" + athleteId;
}

export function CoverageDetails({
  coverage,
  checkIn,
}: {
  coverage: Coverage;
  checkIn?: RiskAthlete["checkIn"];
}) {
  const { locale } = useLocale();
  const text = coachCopy(locale);
  const number = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 1,
  });
  return (
    <dl className="flex flex-wrap gap-3 text-xs">
      {(["training", "wellness"] as const).map((key) => (
        <div key={key}>
          <dt className="text-muted-foreground">{text(key)}</dt>
          <dd className="font-semibold">
            {coverage[key] === null
              ? text("unavailable")
              : number.format(coverage[key]) + "%"}
          </dd>
        </div>
      ))}
      {checkIn && (
        <div>
          <dt className="text-muted-foreground">{text("todayCheckIn")}</dt>
          <dd className="font-semibold">
            {text(checkIn === "shared" ? "sharedToday" : "missingOrPrivate")}
          </dd>
        </div>
      )}
    </dl>
  );
}

export function PriorityAlerts({
  teamId,
  alerts,
  pending,
  total,
}: {
  teamId: string;
  alerts: RiskAlert[];
  pending: number;
  total: number;
}) {
  const { locale } = useLocale();
  const text = coachCopy(locale);
  const ordered = prioritize(alerts);
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("alerts")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {total > 0 && (
          <p className="text-sm text-muted-foreground">
            {text("pendingFlags")} · {pending}
          </p>
        )}
        {ordered.length === 0 ? (
          <p className="text-sm text-muted-foreground">{text("noAlerts")}</p>
        ) : (
          <ul className="divide-y">
            {ordered.map((alert) => (
              <li
                key={alert.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0"
                data-testid="priority-alert"
              >
                <div className="min-w-0 flex-1 space-y-1 wrap-anywhere">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{alert.name}</strong>
                    <ReadinessBadge status={alert.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {alert.reason}
                  </p>
                  {alert.acknowledged && (
                    <p className="text-xs font-medium">
                      {text("acknowledged")}
                    </p>
                  )}
                </div>
                <Link
                  href={reviewHref(teamId, alert.athleteId)}
                  className={buttonVariants({
                    variant: "outline",
                    className: "min-h-11",
                  })}
                >
                  {text("review")}
                  <span className="sr-only"> · {alert.name}</span>
                  <ArrowUpRight aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {total > alerts.length && (
          <p className="text-sm text-muted-foreground">{text("moreFlags")}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function RiskRoster({
  coachId,
  teamId,
  initial,
}: {
  coachId: string;
  teamId: string;
  initial: ApiRoster;
}) {
  const { locale, copy } = useLocale();
  const text = coachCopy(locale);
  const readiness = readinessCopy(locale);
  const heading = useId();
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [status, setStatus] = useState<ReadinessStatus | "all">("all");
  const customized = Boolean(search || status !== "all" || offset);
  const result = useQuery({
    queryKey: ["coach-risk", coachId, teamId, "roster", search, status, offset],
    queryFn: () =>
      getCoachDashboard(teamId, {
        offset,
        limit: initial.limit,
        name: search,
        status: backendStatus(status),
      }),
    enabled: customized,
    staleTime: 0,
    gcTime: 0,
  });
  const response = customized ? result.data : initial;
  const shown = response ? readRoster(response, locale).athletes : [];
  const filtered = Boolean(search || status !== "all");
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2 id={heading}>{text("roster")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          className="grid items-end gap-2 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draft.trim());
            setOffset(0);
          }}
        >
          <div className="min-w-0 space-y-1">
            <Label htmlFor="coach-athlete-search">{text("search")}</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="coach-athlete-search"
                  className="min-h-11 pl-9"
                  type="search"
                  maxLength={100}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (!e.target.value) {
                      setSearch("");
                      setOffset(0);
                    }
                  }}
                />
              </div>
              <Button variant="outline" className="min-h-11" type="submit">
                {text("searchButton")}
              </Button>
            </div>
          </div>
          <div className="min-w-0 space-y-1">
            <Label htmlFor="coach-athlete-status">
              <ListFilter aria-hidden className="size-4" />
              {text("filter")}
            </Label>
            <select
              id="coach-athlete-status"
              className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2"
              value={status}
              onChange={(e) => {
                setStatus(
                  orderedStatuses.find((key) => key === e.target.value) ??
                    "all",
                );
                setOffset(0);
              }}
            >
              <option value="all">{text("all")}</option>
              {orderedStatuses.map((key) => (
                <option value={key} key={key}>
                  {readiness(key)}
                </option>
              ))}
            </select>
          </div>
        </form>
        {customized && result.isPending ? (
          <p role="status">{copy.loading}</p>
        ) : customized && result.isError ? (
          <div>
            <p role="alert">{text("loadingError")}</p>
            <Button variant="outline" onClick={() => void result.refetch()}>
              {copy.retryTeams}
            </Button>
          </div>
        ) : !response ? (
          <p role="alert">{text("unavailable")}</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {shown.length ? offset + 1 : 0}–{offset + shown.length} /{" "}
              {response.total}
            </p>
            {shown.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {text(
                  filtered
                    ? "noResults"
                    : initial.squad_size
                      ? "emptyReviewable"
                      : "empty",
                )}
              </p>
            ) : (
              <>
                <table
                  aria-labelledby={heading}
                  className="hidden w-full table-fixed text-left text-sm md:table"
                >
                  <thead className="border-b">
                    <tr>
                      <th scope="col" className="w-[20%] p-2">
                        {copy.athlete}
                      </th>
                      <th scope="col" className="w-[23%] p-2">
                        {text("readiness")}
                      </th>
                      <th scope="col" className="p-2">
                        {text("reason")}
                      </th>
                      <th scope="col" className="w-[24%] p-2">
                        {text("compliance")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {shown.map((athlete) => (
                      <tr key={athlete.id} className="align-top">
                        <th scope="row" className="p-2 wrap-anywhere">
                          <Link
                            className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline"
                            href={reviewHref(teamId, athlete.id)}
                          >
                            {athlete.name}
                          </Link>
                        </th>
                        <td className="p-2">
                          <ReadinessBadge status={athlete.status} />
                        </td>
                        <td className="p-2 wrap-anywhere">
                          <Reasons athlete={athlete} />
                        </td>
                        <td className="p-2">
                          <CoverageDetails
                            coverage={athlete.coverage}
                            checkIn={athlete.checkIn}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="space-y-2 md:hidden">
                  {shown.map((athlete) => (
                    <li
                      key={athlete.id}
                      className="space-y-2 rounded-lg border p-3 wrap-anywhere"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          className="inline-flex min-h-11 items-center font-semibold text-primary"
                          href={reviewHref(teamId, athlete.id)}
                        >
                          {athlete.name}
                          <ArrowUpRight aria-hidden className="ml-1 size-4" />
                        </Link>
                        <ReadinessBadge status={athlete.status} />
                      </div>
                      <Reasons athlete={athlete} />
                      <CoverageDetails
                        coverage={athlete.coverage}
                        checkIn={athlete.checkIn}
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {(offset > 0 || offset + response.limit < response.total) && (
              <nav className="flex flex-wrap gap-2" aria-label={text("roster")}>
                <Button
                  variant="outline"
                  className="min-h-11"
                  disabled={offset === 0}
                  onClick={() =>
                    setOffset(Math.max(0, offset - response.limit))
                  }
                >
                  {text("previousPage")}
                </Button>
                <Button
                  variant="outline"
                  className="min-h-11"
                  disabled={offset + response.limit >= response.total}
                  onClick={() => setOffset(offset + response.limit)}
                >
                  {text("nextPage")}
                </Button>
              </nav>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
function Reasons({ athlete }: { athlete: RiskAthlete }) {
  const text = coachCopy(useLocale().locale);
  return athlete.reasons.length === 0 ? (
    <p className="text-xs text-muted-foreground">{text("noReasons")}</p>
  ) : (
    <ul className="space-y-0.5 text-xs text-muted-foreground">
      {athlete.reasons.map((reason, index) => (
        <li key={index}>{reason}</li>
      ))}
    </ul>
  );
}
