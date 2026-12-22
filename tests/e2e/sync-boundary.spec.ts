import { expect, test } from "@playwright/test";

const data = {
  account_id: "2a77c592-3b94-4d9c-bca3-00e1b1fa380e",
  records: [
    {
      kind: "training",
      operation: "create",
      client_timestamp: "2025-05-01T10:00:00Z",
      data: {
        idempotency_id: "ffcd98bf-7ef0-4545-bdd4-e93f652fbfa2",
        session_at: "2025-05-01T08:00:00Z",
        activity: "practice",
        duration_minutes: 45,
        rpe: 6,
      },
    },
  ],
};

test("offline queue cannot submit across origins", async ({ request }) => {
  const response = await request.post("/api/offline/sync", {
    data,
    headers: { Origin: "https://unrelated.example" },
  });
  expect(response.status()).toBe(403);
  expect(await response.text()).not.toContain(data.account_id);
});

test("signed-out sync requires reauthentication", async ({ request }) => {
  const response = await request.post("/api/offline/sync", { data });
  expect(response.status()).toBe(401);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.text()).not.toContain(
    data.records[0].data.idempotency_id,
  );
});
