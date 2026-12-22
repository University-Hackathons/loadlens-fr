import { offlineDb, lockAccount } from "./db";
import { syncResponse, accountSchema, type QueueRecord } from "./model";

const busy = new Map<string, Promise<SyncOutcome>>();
export type SyncOutcome = "complete" | "auth" | "offline" | "failed";

export async function verifiedAccount() {
  const response = await fetch("/api/offline/session", {
    cache: "no-store",
    credentials: "same-origin",
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Session check unavailable");
  return accountSchema.parse(await response.json());
}

async function claim(
  accountId: string,
  manual: boolean,
  attempted: Set<string>,
) {
  const now = Date.now();
  return offlineDb.transaction(
    "rw",
    offlineDb.accounts,
    offlineDb.queue,
    async () => {
      if ((await offlineDb.accounts.get("active"))?.accountId !== accountId)
        return;
      const candidates = await offlineDb.queue
        .where("accountId")
        .equals(accountId)
        .filter(
          (record) =>
            !attempted.has(record.id) &&
            !!record.payload &&
            (record.status === "pending" ||
              (record.status === "syncing" &&
                (record.leaseUntil ?? 0) <= now) ||
              (record.status === "failed" &&
                (manual ||
                  (record.retryAt !== undefined && record.retryAt <= now)))),
        )
        .sortBy("createdAt");
      const item = candidates[0];
      if (!item) return;
      const leased = {
        ...item,
        status: "syncing" as const,
        lease: crypto.randomUUID(),
        attempts: (item.attempts ?? 0) + 1,
        leaseUntil: now + 45000,
        updatedAt: now,
      };
      await offlineDb.queue.put(leased);
      return leased;
    },
  );
}

async function finish(item: QueueRecord, patch: Partial<QueueRecord>) {
  await offlineDb.transaction("rw", offlineDb.queue, async () => {
    const current = await offlineDb.queue.get(item.id);
    if (current?.lease !== item.lease || current?.status !== "syncing") return;
    await offlineDb.queue.put({
      ...current,
      ...patch,
      lease: undefined,
      leaseUntil: undefined,
      updatedAt: Date.now(),
    });
  });
}

export function wireRecord(item: QueueRecord) {
  return {
    kind: item.kind,
    operation: item.recordId ? "update" : "create",
    client_timestamp: new Date(item.createdAt).toISOString(),
    data: { ...item.payload, idempotency_id: item.id },
    ...(item.recordId
      ? { record_id: item.recordId, base_version: item.baseVersion }
      : {}),
  };
}

async function run(accountId: string, manual: boolean): Promise<SyncOutcome> {
  if (!navigator.onLine) return "offline";
  if ((await offlineDb.accounts.get("active"))?.accountId !== accountId)
    return "auth";
  try {
    const authorized = await verifiedAccount();
    if (!authorized || authorized.accountId !== accountId) {
      // Keep payloads account-scoped and hide them until a valid sign-in.
      await lockAccount(accountId);
      return "auth";
    }
  } catch {
    return "offline";
  }
  // Bound each foreground pass; automatic and manual retries can safely resume.
  const attempted = new Set<string>();
  for (let index = 0; index < 50; index++) {
    const item = await claim(accountId, manual, attempted);
    if (!item) return "complete";
    attempted.add(item.id);
    try {
      const response = await fetch("/api/offline/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          account_id: accountId,
          records: [wireRecord(item)],
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (response.status === 401 || response.status === 403) {
        await finish(item, {
          status: "pending",
          retryAt: undefined,
          reason: "auth",
        });
        await lockAccount(accountId);
        return "auth";
      }
      if (!response.ok) {
        if (response.status >= 500 || response.status === 429)
          throw new Error("Sync temporarily unavailable");
        await finish(item, {
          status: "failed",
          reason: "invalid_record",
          retryAt: undefined,
        });
        continue;
      }
      const result = syncResponse.parse(await response.json()).results[0];
      if (
        result.idempotency_id !== item.id &&
        result.status !== "validation_failure"
      )
        throw new Error("Unexpected acknowledgement");
      if (result.status === "success" || result.status === "duplicate") {
        await finish(item, {
          status: "synced",
          payload: undefined,
          reason: undefined,
          retryAt: undefined,
          baseVersion: undefined,
          recordId: undefined,
          conflictRecordId: undefined,
          conflictVersion: undefined,
        });
      } else if (result.status === "conflict") {
        await finish(item, {
          status: "conflict",
          reason: result.reason ?? undefined,
          conflictRecordId: result.record_id ?? undefined,
          conflictVersion: result.version ?? undefined,
          retryAt: undefined,
        });
      } else {
        await finish(item, {
          status: "failed",
          reason: result.reason ?? undefined,
          retryAt: undefined,
        });
      }
    } catch {
      await finish(item, {
        status: "failed",
        reason: "network",
        retryAt:
          Date.now() +
          Math.min(300000, 30000 * 2 ** Math.min((item.attempts ?? 1) - 1, 4)) +
          Math.floor(Math.random() * 5000),
      });
      return navigator.onLine ? "failed" : "offline";
    }
  }
  return "complete";
}

export function syncQueue(accountId: string, manual = false) {
  const existing = busy.get(accountId);
  if (existing) return existing;
  const promise = run(accountId, manual).finally(() => busy.delete(accountId));
  busy.set(accountId, promise);
  return promise;
}
