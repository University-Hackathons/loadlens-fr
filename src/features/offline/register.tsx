"use client";
import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/locale";
import { offlineCopy } from "./copy";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
let promptEvent: InstallEvent | undefined;
const listeners = new Set<() => void>();
function updatePrompt(next?: InstallEvent) {
  promptEvent = next;
  for (const listener of listeners) listener();
}
function subscribePrompt(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function PwaRegistration() {
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      updatePrompt(event as InstallEvent);
    };
    const installed = () => updatePrompt();
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    let cancelled = false;
    const register = async () => {
      const existing = await navigator.serviceWorker.getRegistration("/");
      const worker =
        existing?.active ?? existing?.waiting ?? existing?.installing;
      if (worker && new URL(worker.scriptURL).pathname !== "/sw.js") return;
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const ready = await navigator.serviceWorker.ready;
      if (!cancelled && navigator.onLine)
        ready.active?.postMessage({ type: "refresh-offline-shell" });
    };
    void register().catch(() => undefined);
    const online = () => void register().catch(() => undefined);
    window.addEventListener("online", online);
    return () => {
      cancelled = true;
      window.removeEventListener("online", online);
    };
  }, []);
  return null;
}
export function InstallButton() {
  const { locale } = useLocale();
  const t = offlineCopy(locale);
  const event = useSyncExternalStore(
    subscribePrompt,
    () => promptEvent,
    () => undefined,
  );
  if (!event) return null;
  return (
    <Button
      variant="outline"
      onClick={async () => {
        await event.prompt();
        await event.userChoice;
        updatePrompt();
      }}
    >
      {t("install")}
    </Button>
  );
}
