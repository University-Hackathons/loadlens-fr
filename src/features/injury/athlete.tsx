"use client";

import { TranslationReview } from "@/components/shared/translation-review";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/locale";
import { listTeams } from "@/features/teams/actions";
import type { Team } from "@/features/teams/schema";
import {
  getReport,
  getReportGuidance,
  deleteReport,
  listReports,
  revokeReport,
  shareReport,
  updateReport,
} from "./actions";
import {
  Pagination,
  ReportDetails,
  ReportFilterControl,
  ReportOverview,
} from "./components";
import { injuryCopy } from "./copy";
import {
  reportStatuses,
  type Guidance,
  type Report,
  type ReportFilter,
  type ReportStatus,
} from "./model";
import { PainReportForm } from "./report-form";

const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2";

function SupportCard({ guidance }: { guidance: Guidance }) {
  const { locale } = useLocale();
  const text = injuryCopy(locale);
  const sources = guidance.sources.filter(
    (source) =>
      URL.canParse(source) &&
      ["https:", "http:"].includes(new URL(source).protocol),
  );
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("support")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          {locale !== "en" && guidance.support_key === "injury.contact_support"
            ? text("supportText")
            : guidance.support}
        </p>
        <p>
          {locale !== "en" && guidance.urgent_key === "injury.emergency_now"
            ? text("urgentText")
            : guidance.urgent}
        </p>
        {!!sources.length && (
          <details>
            <summary className="cursor-pointer font-medium">
              {text("sources")}
            </summary>
            <ul className="mt-1 space-y-1">
              {sources.map((source) => (
                <li key={source}>
                  <a
                    href={source}
                    className="wrap-anywhere text-primary underline"
                  >
                    {new URL(source).hostname}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardContent>
    </Card>
  );
}

export function AthletePainDashboard({
  athleteId,
  today,
}: {
  athleteId: string;
  today: string;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const cache = useQueryClient();
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState<ReportFilter>("all");
  const [selected, select] = useState<string>();
  const historyKey = ["injury-personal", athleteId] as const;
  const guide = useQuery({
    queryKey: ["injury-guidance"],
    queryFn: getReportGuidance,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const fallback: Guidance = {
    support: text("supportText"),
    urgent: text("urgentText"),
    support_key: "injury.contact_support",
    urgent_key: "injury.emergency_now",
    sources: [
      "https://www.1990.lk/",
      "https://www.cdc.gov/heads-up/signs-symptoms/",
      "https://www.nhs.uk/symptoms/shortness-of-breath/",
    ],
  };

  const history = useQuery({
    queryKey: [...historyKey, offset, filter],
    queryFn: () => listReports(offset, filter),
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
  const teams = useQuery({
    queryKey: ["teams", athleteId, false, "list"],
    queryFn: listTeams,
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
  function refresh() {
    void cache.invalidateQueries({ queryKey: historyKey });
    void cache.invalidateQueries({ queryKey: ["injury-detail", athleteId] });
    void cache.invalidateQueries({
      queryKey: ["athlete-dashboard", athleteId],
    });
    void cache.invalidateQueries({ queryKey: ["readiness", athleteId] });
  }
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4">
      <TranslationReview />
      <h1 className="page-title">{text("title")}</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <SupportCard
            guidance={guide.data ?? history.data?.guidance ?? fallback}
          />
          <PainReportForm
            today={today}
            retentionDays={guide.data?.retention_days}
            saved={() => {
              setOffset(0);
              setFilter("all");
              refresh();
            }}
          />
        </div>
        <Card as="section">
          <CardHeader>
            <CardTitle>
              <h2>{text("history")}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ReportFilterControl
              value={filter}
              change={(value) => {
                setFilter(value);
                setOffset(0);
              }}
            />
            {history.isPending ? (
              <Skeleton aria-label={copy.loading} className="h-28" />
            ) : history.isError ? (
              <div className="space-y-2">
                <p role="alert">{text("error")}</p>
                <Button
                  variant="outline"
                  onClick={() => void history.refetch()}
                >
                  {copy.retryTeams}
                </Button>
              </div>
            ) : !history.data.items.length ? (
              <p className="text-sm text-muted-foreground">
                {text(filter === "all" ? "noReports" : "filteredEmpty")}
              </p>
            ) : (
              <ul className="space-y-2">
                {history.data.items.map((report) => (
                  <li
                    key={report.id}
                    className="space-y-2 rounded-lg border p-3"
                  >
                    <ReportOverview report={report} />
                    <Button
                      className="min-h-11"
                      variant="outline"
                      onClick={() => select(report.id)}
                    >
                      {text("details")}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {history.data && (
              <Pagination page={history.data} change={setOffset} />
            )}
          </CardContent>
        </Card>
      </div>
      {selected && (
        <AthleteReportDialog
          key={selected}
          athleteId={athleteId}
          id={selected}
          teams={teams.data ?? []}
          close={() => select(undefined)}
          refresh={refresh}
        />
      )}
    </div>
  );
}

function AthleteReportDialog({
  id,
  athleteId,
  teams,
  close,
  refresh,
}: {
  id: string;
  athleteId: string;
  teams: Team[];
  close: () => void;
  refresh: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const cache = useQueryClient();
  const key = ["injury-detail", athleteId, id] as const;
  const query = useQuery({
    queryKey: key,
    queryFn: () => getReport(id),
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
  return (
    <Dialog title={text("reportDetails")} onClose={close}>
      {query.isPending ? (
        <Skeleton aria-label={copy.loading} className="h-24" />
      ) : query.isError ? (
        <p role="alert">{text("error")}</p>
      ) : !query.data ? (
        <p role="alert">{text("unavailable")}</p>
      ) : (
        <AthleteReportEditor
          report={query.data}
          teams={teams}
          erased={() => {
            cache.removeQueries({ queryKey: key });
            refresh();
            close();
          }}
          saved={(record) => {
            cache.setQueryData(key, record);
            refresh();
          }}
        />
      )}
    </Dialog>
  );
}

function AthleteReportEditor({
  report,
  teams,
  saved,
  erased,
}: {
  report: Report;
  teams: Team[];
  saved: (report: Report) => void;
  erased: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [severity, setSeverity] = useState(report.severity);
  const [team, setTeam] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<
    "updated" | "sharingSaved" | "closedSaved"
  >();
  const [error, setError] = useState<"invalid" | "changed" | "error">();
  const lock = useRef(false);
  async function save(operation: "update" | "share" | "revoke" | "close") {
    if (lock.current) return;
    if (
      operation === "update" &&
      (!Number.isInteger(severity) || severity < 0 || severity > 10)
    ) {
      setError("invalid");
      return;
    }
    if (operation === "share" && !team) {
      setError("invalid");
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const result =
        operation === "share"
          ? await shareReport(report.id, team)
          : operation === "revoke"
            ? await revokeReport(report.id)
            : await updateReport(report.id, {
                status: operation === "close" ? "closed" : status,
                severity,
              });
      if (result.error) {
        setError(result.error);
        return;
      }
      saved(result.report);
      setNotice(
        operation === "update"
          ? "updated"
          : operation === "close"
            ? "closedSaved"
            : "sharingSaved",
      );
    } catch {
      setError("error");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function erase() {
    if (lock.current) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(undefined);
    try {
      if (await deleteReport(report.id)) erased();
    } catch {
      setError("error");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <ReportDetails report={report} />
      {notice && (
        <p role="status" className="rounded bg-accent p-2">
          {text(notice)}
        </p>
      )}
      {report.status !== "closed" && (
        <>
          <fieldset disabled={busy} className="space-y-3 rounded-lg border p-3">
            <legend className="px-1 font-medium">{text("updateStatus")}</legend>
            <p className="text-xs text-muted-foreground">
              {text("updateHelp")}
            </p>
            <div className="space-y-1">
              <Label htmlFor="update-pain-status">{text("status")}</Label>
              <select
                id="update-pain-status"
                className={selectClass}
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ReportStatus)
                }
              >
                {reportStatuses
                  .filter((item) => item !== "closed")
                  .map((item) => (
                    <option key={item} value={item}>
                      {text(item)}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="update-pain-severity">{text("severity")}</Label>
              <Input
                id="update-pain-severity"
                type="number"
                min={0}
                max={10}
                value={Number.isFinite(severity) ? severity : ""}
                onChange={(event) => setSeverity(event.target.valueAsNumber)}
              />
            </div>
            <Button
              className="min-h-11"
              onClick={() => void save("update")}
              disabled={busy}
            >
              {copy.save}
            </Button>
          </fieldset>
          <fieldset disabled={busy} className="space-y-2 rounded-lg border p-3">
            <legend className="px-1 font-medium">{text("visibility")}</legend>
            {report.teamId ? (
              <>
                <p className="text-sm">
                  {teams.find((item) => item.id === report.teamId)?.name ??
                    text("shared")}
                </p>
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => void save("revoke")}
                >
                  {text("stopSharing")}
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {text("sharedPrivacy")}
                </p>
                <Label htmlFor="share-report-team">{text("chooseTeam")}</Label>
                <select
                  id="share-report-team"
                  className={selectClass}
                  value={team}
                  onChange={(event) => setTeam(event.target.value)}
                >
                  <option value="">{text("noTeam")}</option>
                  {teams.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  className="min-h-11"
                  disabled={!team || busy}
                  onClick={() => void save("share")}
                >
                  {text("confirmShare")}
                </Button>
              </>
            )}
          </fieldset>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{text("closeHelp")}</p>
            <Button
              variant="outline"
              className="min-h-11"
              disabled={busy}
              onClick={() =>
                confirmClose ? void save("close") : setConfirmClose(true)
              }
            >
              {text(confirmClose ? "confirmClose" : "closeReport")}
            </Button>
            {confirmClose && (
              <Button
                variant="outline"
                className="min-h-11"
                disabled={busy}
                onClick={() => setConfirmClose(false)}
              >
                {copy.cancelTeam}
              </Button>
            )}
          </div>
        </>
      )}
      <div className="space-y-2 border-t pt-3">
        {confirmDelete && <p className="text-sm">{text("removeConfirm")}</p>}
        <Button
          variant="destructive"
          className="min-h-11"
          disabled={busy}
          onClick={() => void erase()}
        >
          {text(confirmDelete ? "removeNow" : "remove")}
        </Button>
        {confirmDelete && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => setConfirmDelete(false)}
          >
            {copy.cancelTeam}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {text(error)}
        </p>
      )}
    </div>
  );
}
