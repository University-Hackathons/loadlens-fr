import { describe, expect, it } from "vitest";
import {
  localDate,
  trainingPayload,
  wellnessPayload,
  syncResponse,
  type QueueRecord,
} from "./model";
import { wireRecord } from "./sync";

const id = "3d68d4b4-2c65-4a1e-8c50-4a850eb75661";
const owner = "2d68d4b4-2c65-4a1e-8c50-4a850eb75661";
const training = {
  activity: "practice" as const,
  session_at: "2026-12-18T12:00:00Z",
  duration_minutes: 30,
  rpe: 4,
};
const wellness = {
  wellness_date: "2026-12-18",
  sleep_quality: 4,
  muscle_soreness: 2,
  fatigue: 2,
  stress: 3,
  mood: 5,
};

describe("offline synchronization records", () => {
  it("rejects private notes, injury content and account fields in offline payloads", () => {
    expect(
      trainingPayload.safeParse({ ...training, notes: "private" }).success,
    ).toBe(false);
    expect(
      trainingPayload.safeParse({ ...training, athlete_id: owner }).success,
    ).toBe(false);
    expect(
      wellnessPayload.safeParse({ ...wellness, injury_report: "private" })
        .success,
    ).toBe(false);
    expect(wellnessPayload.safeParse({ ...wellness, mood: 6 }).success).toBe(
      false,
    );
    expect(wellnessPayload.parse(wellness)).toEqual(wellness);
  });
  it("keeps the same UUID and payload on every retry", () => {
    const item: QueueRecord = {
      id,
      accountId: owner,
      kind: "training",
      payload: training,
      status: "pending",
      createdAt: Date.parse(training.session_at),
      updatedAt: 0,
    };
    expect(wireRecord(item)).toEqual({
      kind: "training",
      operation: "create",
      client_timestamp: "2026-12-18T12:00:00.000Z",
      data: { ...training, idempotency_id: id },
    });
    expect(
      wireRecord({
        ...item,
        status: "failed",
        retryAt: 100,
        lease: "other",
        updatedAt: 200,
      }),
    ).toEqual(wireRecord(item));
  });
  it("sends a versioned wellness update only for an explicitly selected server record", () => {
    const item: QueueRecord = {
      id,
      accountId: owner,
      kind: "wellness",
      payload: wellness,
      status: "pending",
      createdAt: 0,
      updatedAt: 0,
      recordId: owner,
      baseVersion: 4,
    };
    expect(wireRecord(item)).toMatchObject({
      operation: "update",
      record_id: owner,
      base_version: 4,
      data: { idempotency_id: id },
    });
  });
  it("retains the original local day across midnight in UTC", () => {
    expect(localDate("Asia/Colombo", new Date("2026-12-18T20:00:00Z"))).toBe(
      "2026-12-19",
    );
  });
  it("validates server duplicate and conflict acknowledgements", () => {
    const base = {
      index: 0,
      idempotency_id: id,
      record_id: owner,
      version: 2,
      processed_at: null,
    };
    expect(
      syncResponse.parse({
        server_timestamp: training.session_at,
        results: [{ ...base, status: "duplicate", reason: null }],
      }).results[0].status,
    ).toBe("duplicate");
    expect(
      syncResponse.parse({
        server_timestamp: training.session_at,
        results: [{ ...base, status: "conflict", reason: "stale_version" }],
      }).results[0].version,
    ).toBe(2);
  });
});
