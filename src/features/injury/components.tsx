"use client";

import Link from "next/link";
import { ClipboardCheck, LockKeyhole, MessageSquareHeart } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { injuryCopy } from "./copy";
import {
  reportStatuses,
  type Report,
  type ReportFilter,
  type ReportPage,
  type ReportStatus,
} from "./model";

export function ReportPainLink({ className }: { className?: string }) {
  const text = injuryCopy(useLocale().locale);
  return (
    <Link
      href="/athlete/pain"
      className={buttonVariants({
        variant: "outline",
        className: "min-h-11 " + (className ?? ""),
      })}
    >
      <MessageSquareHeart aria-hidden />
      {text("report")}
    </Link>
  );
}

export function InjuryInboxLink({ teamId }: { teamId?: string }) {
  const text = injuryCopy(useLocale().locale);
  return (
    <Link
      href={
        "/coach/injuries" +
        (teamId ? "?" + new URLSearchParams({ team: teamId }) : "")
      }
      className={buttonVariants({ variant: "outline", className: "min-h-11" })}
    >
      <LockKeyhole aria-hidden />
      {text("inbox")}
    </Link>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const text = injuryCopy(useLocale().locale);
  return (
    <span className="inline-flex rounded-full border px-2.5 py-1 text-sm font-medium">
      {text(status)}
    </span>
  );
}

export function ReportFilterControl({
  value,
  change,
  includeClosed = true,
}: {
  value: ReportFilter;
  includeClosed?: boolean;
  change: (value: ReportFilter) => void;
}) {
  const text = injuryCopy(useLocale().locale);
  return (
    <div className="space-y-1">
      <Label htmlFor="report-status-filter">{text("status")}</Label>
      <select
        id="report-status-filter"
        className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2 sm:max-w-56"
        value={value}
        onChange={(event) =>
          change(
            reportStatuses.find((item) => item === event.target.value) ?? "all",
          )
        }
      >
        <option value="all">{text("all")}</option>
        {reportStatuses
          .filter((item) => includeClosed || item !== "closed")
          .map((item) => (
            <option key={item} value={item}>
              {text(item)}
            </option>
          ))}
      </select>
    </div>
  );
}

export function ReportDate({ date }: { date: string }) {
  const { locale } = useLocale();
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return (
    <time dateTime={date}>{format.format(new Date(date + "T00:00:00Z"))}</time>
  );
}

export function ReportTimestamp({ at }: { at: string }) {
  const { locale } = useLocale();
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
  return <time dateTime={at}>{format.format(new Date(at))}</time>;
}

export function ReportOverview({
  report,
  coach = false,
}: {
  report: Report;
  coach?: boolean;
}) {
  const text = injuryCopy(useLocale().locale);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold wrap-anywhere">
          {coach
            ? (report.athleteName ?? text("details"))
            : text(report.bodyArea)}
        </h3>
        <ReportStatusBadge status={report.status} />
      </div>
      <dl className="grid gap-1 text-sm sm:grid-cols-2">
        {coach && (
          <div>
            <dt className="text-muted-foreground">{text("area")}</dt>
            <dd>{text(report.bodyArea)}</dd>
          </div>
        )}
        <div>
          <dt className="text-muted-foreground">{text("severity")}</dt>
          <dd className="font-medium tabular-nums">{report.severity}/10</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{text("onset")}</dt>
          <dd>
            <ReportDate date={report.onset} />
          </dd>
        </div>
      </dl>
      {!coach && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole aria-hidden className="size-4" />
          {text(report.teamId ? "shared" : "private")}
        </p>
      )}
      {report.teamId && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ClipboardCheck aria-hidden className="size-4" />
          {text(report.acknowledged ? "acknowledged" : "pending")}
        </p>
      )}
    </div>
  );
}

export function ReportDetails({
  report,
  coach = false,
}: {
  report: Report;
  coach?: boolean;
}) {
  const text = injuryCopy(useLocale().locale);
  return (
    <div className="space-y-4">
      <ReportOverview report={report} coach={coach} />
      {!coach && (
        <div className="space-y-1">
          <h3 className="text-sm font-medium">{text("description")}</h3>
          <p className="text-sm wrap-anywhere whitespace-pre-wrap">
            {report.description || text("noDescription")}
          </p>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {text("reported")} · <ReportTimestamp at={report.createdAt} />
      </p>
      {!coach && report.expiresAt && (
        <p className="text-xs text-muted-foreground">
          {text("expires")} · <ReportTimestamp at={report.expiresAt} />
        </p>
      )}
      {report.acknowledgedAt && (
        <p className="text-sm">
          {text("acknowledged")} ·{" "}
          <ReportTimestamp at={report.acknowledgedAt} />
        </p>
      )}
      <div className="space-y-2">
        <h3 className="font-medium">{text("followup")}</h3>
        {report.notes.length ? (
          <ul className="divide-y">
            {report.notes.map((note) => (
              <li key={note.id} className="space-y-1 py-2">
                <p className="text-xs text-muted-foreground">
                  <ReportTimestamp at={note.recordedAt} />
                </p>
                <p className="text-sm font-medium">{text(note.action)}</p>
                {note.text && (
                  <p className="text-sm wrap-anywhere whitespace-pre-wrap">
                    {note.text}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{text("noNotes")}</p>
        )}
      </div>
    </div>
  );
}
export function Pagination({
  page,
  change,
}: {
  page: ReportPage;
  change: (offset: number) => void;
}) {
  const text = injuryCopy(useLocale().locale);
  if (!page.offset && page.total <= page.limit) return null;
  return (
    <nav className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        className="min-h-11"
        disabled={page.offset === 0}
        onClick={() => change(Math.max(0, page.offset - page.limit))}
      >
        {text("previous")}
      </Button>
      <span className="text-sm tabular-nums">
        {page.offset + 1}–{Math.min(page.offset + page.limit, page.total)} /{" "}
        {page.total}
      </span>
      <Button
        variant="outline"
        className="min-h-11"
        disabled={page.offset + page.limit >= page.total}
        onClick={() => change(page.offset + page.limit)}
      >
        {text("next")}
      </Button>
    </nav>
  );
}
