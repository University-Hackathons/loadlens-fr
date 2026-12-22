import Dexie, { type Table } from "dexie";
import {
  trainingPayload,
  wellnessPayload,
  type Account,
  type QueueRecord,
  type Draft,
} from "./model";

export class OfflineDatabase extends Dexie {
  accounts!: Table<Account, string>;
  queue!: Table<QueueRecord, string>;
  constructor(name = "loadlens-offline") {
    super(name);
    this.version(1).stores({
      accounts: "key",
      queue: "id,accountId,[accountId+status],createdAt",
    });
  }
}
export const offlineDb = new OfflineDatabase();

export async function activateAccount(accountId: string, timezone: string) {
  await offlineDb.queue
    .where("accountId")
    .equals(accountId)
    .filter(
      (row) =>
        row.status === "synced" && row.updatedAt < Date.now() - 7 * 86400000,
    )
    .delete();
  await offlineDb.accounts.put({
    key: "active",
    accountId,
    timezone,
    verifiedAt: Date.now(),
  });
}
export async function lockAccount(accountId?: string) {
  await offlineDb.transaction("rw", offlineDb.accounts, async () => {
    const current = await offlineDb.accounts.get("active");
    if (!accountId || current?.accountId === accountId)
      await offlineDb.accounts.delete("active");
  });
}
export async function accountRecords(accountId: string) {
  return offlineDb.queue
    .where("accountId")
    .equals(accountId)
    .reverse()
    .sortBy("createdAt");
}
export async function recordCount(accountId: string) {
  return offlineDb.queue
    .where("accountId")
    .equals(accountId)
    .filter((item) => item.status !== "synced")
    .count();
}
export async function discardAccount(accountId: string) {
  await offlineDb.transaction(
    "rw",
    offlineDb.accounts,
    offlineDb.queue,
    async () => {
      await offlineDb.queue.where("accountId").equals(accountId).delete();
      const current = await offlineDb.accounts.get("active");
      if (current?.accountId === accountId)
        await offlineDb.accounts.delete("active");
    },
  );
}
export async function enqueue(
  accountId: string,
  draft: Draft,
  id = crypto.randomUUID(),
  baseVersion?: number,
  recordId?: string,
) {
  const payload =
    draft.kind === "training"
      ? trainingPayload.parse(draft.payload)
      : wellnessPayload.parse(draft.payload);
  return offlineDb.transaction(
    "rw",
    offlineDb.accounts,
    offlineDb.queue,
    async () => {
      if ((await offlineDb.accounts.get("active"))?.accountId !== accountId)
        throw new Error("Offline account locked");
      const prior = await offlineDb.queue.get(id);
      if (prior) {
        if (
          prior.accountId !== accountId ||
          prior.kind !== draft.kind ||
          JSON.stringify(prior.payload) !== JSON.stringify(payload)
        )
          throw new Error("Submission ID reused");
        return prior;
      }
      // Only one unsent daily check-in is needed; allow replacement until a send is attempted.
      if (draft.kind === "wellness") {
        const sameDay = await offlineDb.queue
          .where("accountId")
          .equals(accountId)
          .filter(
            (row) =>
              row.kind === "wellness" &&
              row.status === "pending" &&
              !row.lease &&
              !row.retryAt &&
              row.payload !== undefined &&
              "wellness_date" in row.payload &&
              row.payload.wellness_date === draft.payload.wellness_date,
          )
          .first();
        if (sameDay) await offlineDb.queue.delete(sameDay.id);
      }
      const now = Date.now();
      const record: QueueRecord = {
        id,
        accountId,
        kind: draft.kind,
        payload,
        status: "pending",
        createdAt: now,
        updatedAt: now,
        baseVersion,
        recordId,
      };
      await offlineDb.queue.add(record);
      return record;
    },
  );
}
export async function discardRecord(accountId: string, id: string) {
  await offlineDb.transaction(
    "rw",
    offlineDb.accounts,
    offlineDb.queue,
    async () => {
      const active = await offlineDb.accounts.get("active");
      const record = await offlineDb.queue.get(id);
      if (
        active?.accountId === accountId &&
        record?.accountId === accountId &&
        record.status !== "syncing"
      )
        await offlineDb.queue.delete(id);
    },
  );
}
export async function resolveConflict(
  accountId: string,
  id: string,
  recordId: string,
  version: number,
) {
  await offlineDb.transaction(
    "rw",
    offlineDb.accounts,
    offlineDb.queue,
    async () => {
      const account = await offlineDb.accounts.get("active");
      const record = await offlineDb.queue.get(id);
      if (
        account?.accountId !== accountId ||
        record?.accountId !== accountId ||
        record.status !== "conflict" ||
        record.kind !== "wellness" ||
        !record.payload ||
        record.conflictRecordId !== recordId
      )
        return;
      const now = Date.now();
      await offlineDb.queue.add({
        id: crypto.randomUUID(),
        accountId,
        kind: "wellness",
        payload: record.payload,
        baseVersion: version,
        recordId,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      });
      await offlineDb.queue.delete(id);
    },
  );
}
