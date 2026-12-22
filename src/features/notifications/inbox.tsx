"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Circle } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import type { Role } from "@/lib/navigation";
import {
  getInbox,
  markAll,
  markNotice,
  getPreferences,
  listDevices,
  registerDevice,
  removeCurrentSession,
} from "./actions";
import {
  subscribeForeground,
  browserPushState,
  refreshBrowserPush,
} from "./browser";
import { notificationCopy } from "./copy";
import { noticeHref, type Notice } from "./model";
import { NotificationPreferences } from "./preferences";

type Props = { accountId: string; role: Role };
const key = (id: string) => ["notifications", id];
const pageSize = 25;

function useNoticeMutations(accountId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: key(accountId) });
  const mark = useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) =>
      markNotice(id, read),
    onSuccess: refresh,
  });
  const all = useMutation({ mutationFn: markAll, onSuccess: refresh });
  return { mark, all };
}
function Row({
  notice,
  role,
  onMark,
  pending,
  compact = false,
}: {
  notice: Notice;
  role: Role;
  onMark: (read: boolean) => Promise<unknown>;
  pending: boolean;
  compact?: boolean;
}) {
  const { locale } = useLocale();
  const t = notificationCopy(locale);
  const router = useRouter();
  const href = noticeHref(notice, role);
  const unread = notice.read_at === null;
  const title = t(notice.kind);
  const date = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(notice.created_at));
  return (
    <li className="flex min-w-0 gap-3 border-b px-3 py-3 last:border-b-0">
      <Circle
        aria-hidden="true"
        className={`mt-1.5 size-3 shrink-0 ${unread ? "fill-primary text-primary" : "text-muted-foreground"}`}
      />
      <div className="min-w-0 flex-1 space-y-1">
        {href ? (
          <Link
            href={href}
            className="block font-medium hover:underline"
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                !unread
              )
                return;
              event.preventDefault();
              void onMark(true)
                .then(() => router.push(href))
                .catch(() => router.push(href));
            }}
          >
            {title}
          </Link>
        ) : (
          <p className="font-medium">{title}</p>
        )}
        {!compact && notice.message?.language === locale && (
          <p className="text-sm text-muted-foreground">{notice.message.text}</p>
        )}
        <p className="text-xs text-muted-foreground">
          <time dateTime={notice.created_at}>{date}</time> ·{" "}
          {t(unread ? "unread" : "read")}
        </p>
        {!compact && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => void onMark(unread).catch(() => undefined)}
          >
            {t(unread ? "markRead" : "markUnread")}
          </Button>
        )}
        {compact && unread && !href && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending}
            onClick={() => void onMark(true).catch(() => undefined)}
          >
            {t("markRead")}
          </Button>
        )}
      </div>
    </li>
  );
}

export function NotificationBell({ accountId, role }: Props) {
  const { locale } = useLocale();
  const t = notificationCopy(locale);
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [...key(accountId), "preview", locale],
    queryFn: () => getInbox(false, 0, 5),
    staleTime: 15000,
    refetchInterval: 30000,
  });
  const { mark, all } = useNoticeMutations(accountId);
  useEffect(() => {
    let stopped = false;
    let dispose: (() => void) | undefined;
    let refreshing = false;
    async function refreshDevice() {
      if (refreshing || stopped) return;
      const permission = browserPushState();
      if (!["granted", "denied", "default"].includes(permission)) return;
      refreshing = true;
      try {
        const [devices, prefs] = await Promise.all([
          listDevices(),
          getPreferences(),
        ]);
        if (stopped || !devices.some((device) => device.current)) return;
        if (permission !== "granted") {
          await removeCurrentSession();
        } else if (prefs.push_enabled && prefs.enabled) {
          const result = await refreshBrowserPush();
          if (!stopped && result.token) await registerDevice(result.token);
        }
      } catch {
        // Explicit enable remains available if a background refresh fails.
      } finally {
        refreshing = false;
        if (!stopped)
          void queryClient.invalidateQueries({
            queryKey: ["notification-devices", accountId],
          });
      }
    }
    void refreshDevice();
    window.addEventListener("focus", refreshDevice);
    let listening = false;
    async function listen() {
      if (listening || stopped) return;
      listening = true;
      try {
        const cleanup = await subscribeForeground(
          () =>
            void queryClient.invalidateQueries({ queryKey: key(accountId) }),
        );
        if (stopped) cleanup?.();
        else dispose = cleanup;
      } catch {
        // Polling continues independently of Firebase.
      } finally {
        if (!dispose) listening = false;
      }
    }
    void listen();
    window.addEventListener("loadlens-push-enabled", listen);
    return () => {
      stopped = true;
      window.removeEventListener("focus", refreshDevice);
      window.removeEventListener("loadlens-push-enabled", listen);
      dispose?.();
    };
  }, [accountId, queryClient]);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const count = query.data?.unread_count;
  return (
    <div ref={container} className="relative">
      <Button
        ref={trigger}
        variant="ghost"
        size="icon"
        className="relative size-10"
        aria-label={
          count === undefined
            ? t("title")
            : `${t("title")} · ${count} ${t("unread")}`
        }
        aria-expanded={open}
        aria-controls="notification-dropdown"
        onClick={() => setOpen(!open)}
      >
        <Bell className="size-5" aria-hidden="true" />
        {count !== undefined && count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-primary px-1 text-[10px] leading-5 font-bold text-primary-foreground">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Button>
      {open && (
        <section
          id="notification-dropdown"
          aria-label={t("title")}
          className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:w-80"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
            <h2 className="font-semibold">{t("title")}</h2>
            <Button
              variant="ghost"
              size="sm"
              disabled={!count || all.isPending}
              onClick={() => all.mutate()}
            >
              {t("markAll")}
            </Button>
          </div>
          {query.isPending && (
            <div className="p-4" role="status" aria-busy="true">
              <div className="h-12 animate-pulse rounded bg-muted" />
            </div>
          )}
          {(query.isError || mark.isError || all.isError) && (
            <p role="alert" className="p-3 text-sm text-destructive">
              {t("error")}
            </p>
          )}
          {query.data && (
            <ul
              className="max-h-[50vh] overflow-auto"
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setOpen(false);
              }}
            >
              {query.data.items.map((notice) => (
                <Row
                  key={notice.id}
                  notice={notice}
                  role={role}
                  compact
                  pending={mark.isPending}
                  onMark={(read) => mark.mutateAsync({ id: notice.id, read })}
                />
              ))}
              {query.data.items.length === 0 && (
                <li className="p-4 text-sm text-muted-foreground">
                  {t("empty")}
                </li>
              )}
            </ul>
          )}
          <Link
            href="/notifications"
            className="block border-t p-3 text-center text-sm font-medium text-primary hover:underline"
            onClick={() => setOpen(false)}
          >
            {t("open")}
          </Link>
        </section>
      )}
    </div>
  );
}

export function NotificationInbox({
  accountId,
  role,
  timezone,
}: Props & { timezone: string }) {
  const { locale } = useLocale();
  const t = notificationCopy(locale);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [offset, setOffset] = useState(0);
  const query = useQuery({
    queryKey: [...key(accountId), "inbox", locale, unreadOnly, offset],
    queryFn: () => getInbox(unreadOnly, offset, pageSize),
  });
  const { mark, all } = useNoticeMutations(accountId);
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5">
      <h1 className="page-title">{t("title")}</h1>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>
              {t("all")}
              {query.data && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({query.data.unread_count} {t("unread")})
                </span>
              )}
            </CardTitle>
            <Button
              variant="outline"
              disabled={!query.data?.unread_count || all.isPending}
              onClick={() => {
                all.mutate(undefined, { onSuccess: () => setOffset(0) });
              }}
            >
              {t("markAll")}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant={!unreadOnly ? "default" : "outline"}
              aria-pressed={!unreadOnly}
              onClick={() => {
                setUnreadOnly(false);
                setOffset(0);
              }}
            >
              {t("all")}
            </Button>
            <Button
              variant={unreadOnly ? "default" : "outline"}
              aria-pressed={unreadOnly}
              onClick={() => {
                setUnreadOnly(true);
                setOffset(0);
              }}
            >
              {t("unread")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {query.isPending && (
            <div
              role="status"
              aria-busy="true"
              className="h-36 animate-pulse rounded bg-muted"
            />
          )}
          {(query.isError || mark.isError || all.isError) && (
            <p role="alert" className="text-sm text-destructive">
              {t("error")}
            </p>
          )}
          {query.data && (
            <>
              <ul>
                {query.data.items.map((notice) => (
                  <Row
                    key={notice.id}
                    notice={notice}
                    role={role}
                    pending={mark.isPending}
                    onMark={(read) => mark.mutateAsync({ id: notice.id, read })}
                  />
                ))}
              </ul>
              {!query.data.items.length && (
                <p className="py-6 text-center text-muted-foreground">
                  {t(unreadOnly ? "emptyUnread" : "empty")}
                </p>
              )}
              {(offset > 0 || query.data.has_more) && (
                <div className="mt-3 flex justify-between">
                  <Button
                    variant="outline"
                    disabled={offset === 0}
                    onClick={() => setOffset(Math.max(0, offset - pageSize))}
                  >
                    {t("previous")}
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!query.data.has_more}
                    onClick={() => setOffset(offset + pageSize)}
                  >
                    {t("next")}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
      <NotificationPreferences
        accountId={accountId}
        role={role}
        timezone={timezone}
      />
    </div>
  );
}
