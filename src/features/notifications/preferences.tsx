"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import type { Role } from "@/lib/navigation";
import {
  getPreferences,
  updatePreferences,
  listDevices,
  registerDevice,
  removeDevice,
  removeCurrentSession,
} from "./actions";
import {
  browserPushState,
  enableBrowserPush,
  refreshBrowserPush,
  unsubscribeLocal,
} from "./browser";
import { notificationCopy } from "./copy";
import {
  notificationKinds,
  type Preferences,
  type PushState,
  type Device,
} from "./model";

const settingsKey = (id: string) => ["notification-preferences", id];
const devicesKey = (id: string) => ["notification-devices", id];
const permissionText = {
  checking: null,
  unsupported: "unsupported",
  unconfigured: "unconfigured",
  default: "permissionDefault",
  denied: "permissionDenied",
  granted: "permissionGranted",
} as const;

export function NotificationPreferences({
  accountId,
  role,
  timezone,
}: {
  accountId: string;
  role: Role;
  timezone: string;
}) {
  const { locale } = useLocale();
  const t = notificationCopy(locale);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: settingsKey(accountId),
    queryFn: getPreferences,
  });
  const devices = useQuery({
    queryKey: devicesKey(accountId),
    queryFn: listDevices,
  });
  const [permission, setPermission] = useState<PushState>("checking");
  const [feedback, setFeedback] = useState<
    "pushEnabled" | "pushDisabled" | "deviceRemoved" | null
  >(null);
  useEffect(() => {
    const refresh = () => setPermission(browserPushState());
    // Read capability on focus. The permission dialog is only invoked by the enable button.
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  const apply = async (patch: Partial<Preferences>) => {
    const result = await updatePreferences(patch);
    client.setQueryData(settingsKey(accountId), result);
    return result;
  };
  const save = useMutation({ mutationFn: apply });
  const refreshDevices = () =>
    client.invalidateQueries({ queryKey: devicesKey(accountId) });
  const enable = useMutation({
    mutationFn: async () => {
      setFeedback(null);
      const result = await enableBrowserPush();
      setPermission(result.state);
      if (!result.token) return;
      try {
        try {
          await registerDevice(result.token);
        } catch {
          // The browser can retain a token assigned to a prior login. Rotate
          // the local subscription before retrying the explicit opt-in.
          await unsubscribeLocal();
          const rotated = await refreshBrowserPush();
          if (!rotated.token) throw new Error("Push token unavailable");
          await registerDevice(rotated.token);
        }
        await apply({ push_enabled: true });
      } catch (error) {
        await removeCurrentSession().catch(() => undefined);
        await unsubscribeLocal().catch(() => undefined);
        throw error;
      }
      await refreshDevices();
      window.dispatchEvent(new Event("loadlens-push-enabled"));
      setFeedback("pushEnabled");
    },
  });
  const disable = useMutation({
    mutationFn: async () => {
      setFeedback(null);
      await apply({ push_enabled: false });
      await removeCurrentSession();
      await unsubscribeLocal().catch(() => undefined);
      await refreshDevices();
      setFeedback("pushDisabled");
    },
  });
  const remove = useMutation({
    mutationFn: async (device: Device) => {
      setFeedback(null);
      await removeDevice(device.id);
      if (device.current) await unsubscribeLocal().catch(() => undefined);
      await refreshDevices();
      setFeedback("deviceRemoved");
    },
  });
  const busy =
    save.isPending || enable.isPending || disable.isPending || remove.isPending;
  const prefs = query.data;
  const relevant = notificationKinds.filter((kind) =>
    role === "athlete"
      ? ["wellness_reminder", "training_reminder", "session_update"].includes(
          kind,
        )
      : role === "coach"
        ? [
            "weekly_summary",
            "red_flag",
            "pain_report",
            "session_update",
          ].includes(kind)
        : false,
  );
  const permissionKey = permissionText[permission];
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t("preferences")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {query.isPending && (
            <div
              className="h-24 animate-pulse rounded bg-muted"
              role="status"
              aria-busy="true"
            />
          )}
          {(query.isError || save.isError) && (
            <p role="alert" className="text-destructive">
              {t("error")}
            </p>
          )}
          {save.isSuccess && (
            <p role="status" className="text-sm text-muted-foreground">
              {t("saved")}
            </p>
          )}
          {prefs && (
            <>
              <label className="flex min-h-11 items-center gap-3 font-medium">
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  checked={prefs.enabled}
                  disabled={busy}
                  onChange={(event) =>
                    save.mutate({ enabled: event.target.checked })
                  }
                />
                {t("enabled")}
              </label>
              <p className="text-sm text-muted-foreground">
                {t("enabledHelp")}
              </p>
              {relevant.length > 0 && (
                <fieldset
                  className="grid gap-2"
                  disabled={busy || !prefs.enabled}
                >
                  <legend className="mb-2 font-semibold">
                    {t("categories")}
                  </legend>
                  {relevant.map((kind) => (
                    <label
                      key={kind}
                      className="flex min-h-11 items-center gap-3"
                    >
                      <input
                        type="checkbox"
                        className="size-5 accent-primary"
                        checked={!prefs.muted.includes(kind)}
                        onChange={(event) =>
                          save.mutate({
                            muted: event.target.checked
                              ? prefs.muted.filter((item) => item !== kind)
                              : [...prefs.muted, kind],
                          })
                        }
                      />
                      {t(kind)}
                    </label>
                  ))}
                </fieldset>
              )}
              {role === "athlete" && (
                <div className="grid gap-2">
                  <label htmlFor="reminder-hour" className="font-medium">
                    {t("reminderTime")}
                  </label>
                  <select
                    id="reminder-hour"
                    className="h-11 w-full max-w-xs rounded-md border bg-background px-3"
                    disabled={
                      busy ||
                      !prefs.enabled ||
                      prefs.muted.includes("wellness_reminder")
                    }
                    value={prefs.wellness_hour}
                    onChange={(event) =>
                      save.mutate({ wellness_hour: Number(event.target.value) })
                    }
                  >
                    {Array.from({ length: 24 }, (_, hour) => (
                      <option key={hour} value={hour}>
                        {String(hour).padStart(2, "0")}:00
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-muted-foreground">
                    {t("reminderHelp")} ({timezone})
                  </p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("push")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t("pushHelp")}</p>
          {permissionKey && (
            <p role="status" className="text-sm">
              {t(permissionKey)}
            </p>
          )}
          {(enable.isError || disable.isError || remove.isError) && (
            <p role="alert" className="text-sm text-destructive">
              {t("pushError")}
            </p>
          )}
          {!feedback && prefs && devices.data && (
            <p className="text-sm text-muted-foreground">
              {t(
                !prefs.push_enabled
                  ? "pushDisabled"
                  : devices.data.some((device) => device.current) &&
                      permission === "granted"
                    ? "pushEnabled"
                    : "notRegistered",
              )}
            </p>
          )}
          {feedback && (
            <p role="status" className="text-sm">
              {t(feedback)}
            </p>
          )}
          {prefs && (
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={
                  busy ||
                  !prefs.enabled ||
                  !["default", "granted"].includes(permission)
                }
                onClick={() => enable.mutate()}
              >
                {t("enablePush")}
              </Button>
              <Button
                variant="outline"
                disabled={busy || !prefs.push_enabled}
                onClick={() => disable.mutate()}
              >
                {t("disablePush")}
              </Button>
            </div>
          )}
          <h3 className="font-semibold">{t("devices")}</h3>
          {devices.isPending && (
            <div
              className="h-12 animate-pulse rounded bg-muted"
              role="status"
              aria-busy="true"
            />
          )}
          {devices.isError && (
            <p role="alert" className="text-destructive">
              {t("error")}
            </p>
          )}
          {devices.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("noDevices")}</p>
          )}
          <ul className="divide-y">
            {devices.data?.map((device) => (
              <li
                key={device.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">
                    {t(device.current ? "currentDevice" : "device")}
                  </p>
                  <time
                    dateTime={device.created_at}
                    className="text-xs text-muted-foreground"
                  >
                    {new Intl.DateTimeFormat(locale + "-LK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Colombo",
                    }).format(new Date(device.created_at))}
                  </time>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(t("confirmRemove")))
                      remove.mutate(device);
                  }}
                >
                  {t("removeDevice")}
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
