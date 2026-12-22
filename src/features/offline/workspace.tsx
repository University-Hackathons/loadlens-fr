"use client";

import { useTranslations } from "next-intl";

import { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff, CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import { SessionForm } from "@/features/training-log/form";
import { CheckInForm } from "@/features/wellness/form";
import type { FormValues } from "@/features/wellness/schema";
import { wellnessCopy } from "@/features/wellness/copy";
import { metrics } from "@/features/wellness/schema";
import {
  conflictSnapshot,
  localDate,
  type Account,
  type ConflictSnapshot,
  type Draft,
  type QueueRecord,
} from "./model";
import {
  activateAccount,
  discardRecord,
  enqueue,
  lockAccount,
  resolveConflict,
} from "./db";
import {
  useForegroundSync,
  useOfflineAccount,
  useOnline,
  useRecords,
} from "./hooks";
import { offlineCopy } from "./copy";
import { InstallButton } from "./register";
import { verifiedAccount } from "./sync";

export function ConnectionStatus({ accountId }: { accountId?: string }) {
  const { locale } = useLocale();
  const t = offlineCopy(locale);
  const online = useOnline();
  const records = useRecords(accountId);
  const count = records.filter((row) => row.status !== "synced").length;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span
        role="status"
        className="inline-flex items-center gap-1 text-muted-foreground"
      >
        {online ? (
          <Wifi className="size-4" aria-hidden />
        ) : (
          <WifiOff className="size-4" aria-hidden />
        )}
        {t(online ? "online" : "offline")}
      </span>
      {accountId && (
        <a
          href="/offline"
          className="inline-flex min-h-9 items-center gap-1 rounded-md border px-2 font-medium hover:bg-accent"
        >
          <CloudUpload className="size-4" aria-hidden />
          {t("title")} · {count} {t("pending")}
        </a>
      )}
      <InstallButton />
    </div>
  );
}

function ConflictActions({
  record,
  accountId,
  onResolved,
}: {
  record: QueueRecord;
  accountId: string;
  onResolved: () => void;
}) {
  const { locale } = useLocale();
  const t = offlineCopy(locale),
    wellness = wellnessCopy(locale);
  const online = useOnline();
  const [current, setCurrent] = useState<ConflictSnapshot>();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const queued =
    record.payload && "wellness_date" in record.payload
      ? record.payload
      : undefined;
  async function inspect() {
    if (!queued) return;
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch(
        "/api/offline/sync?" +
          new URLSearchParams({
            account_id: accountId,
            date: queued.wellness_date,
          }),
        { cache: "no-store" },
      );
      if (!res.ok) throw new Error("Unavailable");
      setCurrent(conflictSnapshot.parse(await res.json()));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="space-y-2 rounded-md border border-amber-600/40 p-2">
      <p className="text-sm">{t("conflictHelp")}</p>
      {queued && record.conflictRecordId && (
        <Button
          variant="outline"
          size="sm"
          disabled={loading || !online}
          onClick={() => void inspect()}
        >
          {t("review")}
        </Button>
      )}
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          {t("auth")}
        </p>
      )}
      {current && queued && (
        <>
          <dl className="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-1 text-sm">
            <dt />
            <dd className="font-medium">{t("online")}</dd>
            <dd className="font-medium">{t("pending")}</dd>
            {metrics.map((metric) => (
              <div key={metric} className="contents">
                <dt>{wellness(metric)}</dt>
                <dd>{current[metric]}</dd>
                <dd>{queued[metric]}</dd>
              </div>
            ))}
          </dl>
          <Button
            size="sm"
            onClick={async () => {
              if (window.confirm(t("replaceConfirm"))) {
                await resolveConflict(
                  accountId,
                  record.id,
                  current.id,
                  current.version,
                );
                onResolved();
              }
            }}
          >
            {t("replace")}
          </Button>
        </>
      )}
    </div>
  );
}

export function LocalQueue({ accountId }: { accountId: string }) {
  const { locale } = useLocale();
  const messages = useTranslations("common");
  const t = offlineCopy(locale);
  const records = useRecords(accountId);
  const online = useOnline();
  const { running, retry } = useForegroundSync(accountId);
  const count = records.filter((row) => row.status !== "synced").length;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <h2>{t("queue")}</h2>{" "}
          <span className="text-sm text-muted-foreground">
            {count} {t("pendingCount")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          variant="outline"
          disabled={!online || running || !count}
          onClick={() => void retry(true)}
        >
          <CloudUpload />
          {running ? t("syncing") : t("retry")}
        </Button>
        {!records.length && (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        )}
        <ul className="divide-y">
          {records.map((record) => (
            <li key={record.id} className="space-y-2 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{t(record.kind)}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat(locale + "-LK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Colombo",
                    }).format(new Date(record.createdAt))}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2 py-1 text-xs font-medium ${record.status === "conflict" || record.status === "failed" ? "text-destructive" : "text-foreground"}`}
                >
                  {t(record.status)}
                </span>
              </div>
              {record.payload && "duration_minutes" in record.payload && (
                <p className="text-sm text-muted-foreground">
                  {messages("durationMinutes", {
                    count: record.payload.duration_minutes,
                  })}{" "}
                  · RPE {record.payload.rpe}
                </p>
              )}
              {record.payload && "wellness_date" in record.payload && (
                <p className="text-sm text-muted-foreground">
                  {record.payload.wellness_date}
                </p>
              )}
              {record.status === "failed" && record.reason !== "network" && (
                <p role="alert" className="text-sm text-destructive">
                  {t("rejected")}
                </p>
              )}
              {record.status === "conflict" && (
                <ConflictActions
                  record={record}
                  accountId={accountId}
                  onResolved={() => void retry(true)}
                />
              )}
              {record.status !== "syncing" && record.status !== "synced" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(t("discardConfirm")))
                      void discardRecord(accountId, record.id);
                  }}
                >
                  {t(
                    record.kind === "wellness" && record.status === "conflict"
                      ? "keepOnline"
                      : "discard",
                  )}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function OfflineLogging({ account }: { account: Account }) {
  const { locale } = useLocale();
  const t = offlineCopy(locale);
  const [trainingSaved, setTrainingSaved] = useState(false);
  const [wellnessSaved, setWellnessSaved] = useState(false);
  const [wellnessBusy, setWellnessBusy] = useState(false);
  const [wellnessError, setWellnessError] = useState(false);
  const [wellnessId, setWellnessId] = useState(() => crypto.randomUUID());
  const busy = useRef(false);
  const date = localDate(account.timezone);
  async function store(draft: Draft, id: string) {
    await enqueue(account.accountId, draft, id);
    window.dispatchEvent(new Event("loadlens-offline-queued"));
  }
  async function checkIn(values: FormValues) {
    if (busy.current) return;
    busy.current = true;
    setWellnessBusy(true);
    setWellnessError(false);
    try {
      const { sleep_quality, muscle_soreness, fatigue, stress, mood } = values;
      await store(
        {
          kind: "wellness",
          payload: {
            sleep_quality,
            muscle_soreness,
            fatigue,
            stress,
            mood,
            wellness_date: date,
          },
        },
        wellnessId,
      );
      setWellnessSaved(true);
    } catch {
      setWellnessError(true);
    } finally {
      busy.current = false;
      setWellnessBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <p className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
        {t("privacy")}
      </p>
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t("training")}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trainingSaved ? (
              <div className="space-y-2">
                <p role="status">{t("saved")}</p>
                <Button onClick={() => setTrainingSaved(false)}>
                  {t("logAnother")}
                </Button>
              </div>
            ) : (
              <SessionForm
                plans={[]}
                planError={false}
                saved={() => undefined}
                offlineSave={async (payload, id) => {
                  await store({ kind: "training", payload }, id);
                  setTrainingSaved(true);
                }}
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t("wellness")}</h2>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {t("day")} · {date}
            </p>
          </CardHeader>
          <CardContent>
            {wellnessSaved ? (
              <div className="space-y-2">
                <p role="status">{t("saved")}</p>
                <Button
                  onClick={() => {
                    setWellnessSaved(false);
                    setWellnessId(crypto.randomUUID());
                  }}
                >
                  {wellnessCopy(locale)("edit")}
                </Button>
              </div>
            ) : (
              <CheckInForm
                offline
                busy={wellnessBusy}
                submit={(values) => void checkIn(values)}
              />
            )}
            {wellnessError && (
              <p role="alert" className="text-destructive">
                {t("error")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
      <LocalQueue accountId={account.accountId} />
    </div>
  );
}

export function OfflinePage() {
  const { locale } = useLocale();
  const t = offlineCopy(locale);
  const { account, storageError } = useOfflineAccount();
  const online = useOnline();
  const [verifiedId, setVerifiedId] = useState<string | null>();
  useEffect(() => {
    let disposed = false;
    if (!online) {
      Promise.resolve().then(() => {
        if (!disposed) setVerifiedId(undefined);
      });
      return;
    }
    void verifiedAccount()
      .then(async (profile) => {
        if (disposed) return;
        if (profile) {
          await activateAccount(profile.accountId, profile.timezone);
          if (!disposed) setVerifiedId(profile.accountId);
        } else {
          await lockAccount();
          if (!disposed) setVerifiedId(null);
        }
      })
      .catch(() => {
        if (!disposed) setVerifiedId(null);
      });
    return () => {
      disposed = true;
    };
  }, [online]);
  const show = account && (!online || verifiedId === account.accountId);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-5xl space-y-5 bg-background p-4 text-foreground sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="page-title">LoadLens · {t("title")}</h1>
        <ConnectionStatus accountId={show ? account.accountId : undefined} />
      </header>
      <div className="flex flex-wrap gap-2">
        <a
          className="inline-flex min-h-11 items-center rounded-lg border px-3"
          href="/dashboard"
        >
          {t("home")}
        </a>
        {show && (
          <Button
            variant="outline"
            onClick={() => void lockAccount(account.accountId)}
          >
            {t("lock")}
          </Button>
        )}
      </div>
      {storageError ? (
        <p role="alert">{t("unavailable")}</p>
      ) : show ? (
        <OfflineLogging key={account.accountId} account={account} />
      ) : account === null || verifiedId !== undefined ? (
        <p role="status">
          {t("auth")}{" "}
          <a className="text-primary underline" href="/login">
            {t("locked")}
          </a>
        </p>
      ) : (
        <p role="status">{t("title")}…</p>
      )}
    </main>
  );
}
