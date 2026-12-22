"use client";

import { liveQuery } from "dexie";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  offlineDb,
  accountRecords,
  recordCount,
  activateAccount,
  lockAccount,
} from "./db";
import { syncQueue, verifiedAccount } from "./sync";
import type { Account, QueueRecord } from "./model";
import type { Role } from "@/lib/navigation";

function subscribeOnline(fn: () => void) {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => {
    window.removeEventListener("online", fn);
    window.removeEventListener("offline", fn);
  };
}
export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

export function useOfflineAccount() {
  const [account, setAccount] = useState<Account | null | undefined>();
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const subscription = liveQuery(() =>
      offlineDb.accounts.get("active"),
    ).subscribe({
      next: (account) => setAccount(account ?? null),
      error: () => {
        setStorageError(true);
        setAccount(null);
      },
    });
    return () => subscription.unsubscribe();
  }, []);
  return { account, storageError };
}

export function useRecords(accountId?: string) {
  const [state, setState] = useState<{
    accountId?: string;
    records: QueueRecord[];
  }>({ records: [] });
  useEffect(() => {
    if (!accountId) return;
    const subscription = liveQuery(() => accountRecords(accountId)).subscribe({
      next: (records) => setState({ accountId, records }),
      error: () => setState({ accountId, records: [] }),
    });
    return () => subscription.unsubscribe();
  }, [accountId]);
  return state.accountId === accountId ? state.records : [];
}

// A server-authorized workspace may establish an offline account. A stale
// tab must revalidate the cookie before changing the locally active account.
export function useVerifiedWorkspace(accountId: string, role: Role) {
  const online = useOnline();
  useEffect(() => {
    let disposed = false;
    if (!online) return;
    void verifiedAccount()
      .then(async (profile) => {
        if (disposed) return;
        if (role === "athlete" && profile?.accountId === accountId) {
          await activateAccount(profile.accountId, profile.timezone);
        } else if (role !== "athlete") {
          await lockAccount();
        } else {
          await lockAccount(accountId);
        }
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
    };
  }, [accountId, role, online]);
}

export function useForegroundSync(accountId?: string) {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [running, setRunning] = useState(false);
  const retry = useCallback(
    async (manual = false) => {
      if (!accountId || !navigator.onLine) return;
      try {
        const before = await recordCount(accountId);
        if (!before) return;
        setRunning(true);
        await syncQueue(accountId, manual);
        if ((await recordCount(accountId)) >= before) return;
        for (const key of [
          "training-history",
          "wellness",
          "athlete-dashboard",
          "readiness",
          "load-analytics",
        ]) {
          void queryClient.invalidateQueries({ queryKey: [key, accountId] });
        }
      } catch {
        // Storage failures are exposed by the offline account and form UI.
      } finally {
        setRunning(false);
      }
    },
    [accountId, queryClient],
  );
  useEffect(() => {
    if (!accountId || !online) return;
    const onFocus = () => void retry();
    const initial = window.setTimeout(onFocus, 0);
    const timer = window.setInterval(onFocus, 30000);
    window.addEventListener("focus", onFocus);
    window.addEventListener("loadlens-offline-queued", onFocus);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("loadlens-offline-queued", onFocus);
    };
  }, [accountId, online, retry]);
  return { running, retry };
}
