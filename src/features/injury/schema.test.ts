import { expect, it } from "vitest";
import {
  detailSchema,
  readReport,
  reportInput,
  updateInput,
  followupInput,
} from "./schema";

it("requires explicit consent and valid area, severity and dates", () => {
  const input = {
    bodyArea: "knee",
    severity: 0,
    onset: "2026-12-18",
    description: "",
    consent: true,
  };
  expect(reportInput.safeParse(input).success).toBe(true);
  expect(reportInput.safeParse({ ...input, severity: null }).success).toBe(
    false,
  );
  expect(reportInput.safeParse({ ...input, severity: 11 }).success).toBe(false);
  expect(reportInput.safeParse({ ...input, consent: false }).success).toBe(
    false,
  );
  expect(reportInput.safeParse({ ...input, onset: "2026-02-30" }).success).toBe(
    false,
  );
  expect(
    updateInput.safeParse({ status: "monitoring", severity: 4 }).success,
  ).toBe(true);
  expect(
    followupInput.safeParse({ action: "check_in", note: "x".repeat(501) })
      .success,
  ).toBe(false);
});

it("treats historical team identifiers as private after access is withdrawn", () => {
  const at = "2026-12-18T09:00:00Z";
  const id = "80f04dd9-09a9-4407-97db-1158b8d30f5d";
  const body = detailSchema.parse({
    id,
    athlete_id: id,
    team_id: id,
    report_date: "2026-12-18",
    onset_date: "2026-12-18",
    body_area: "knee",
    pain_severity: 0,
    status: "monitoring",
    shared_at: null,
    acknowledged: false,
    created_at: at,
    updated_at: at,
    expires_at: at,
    description: "private",
    updates: [
      {
        id,
        kind: "follow_up",
        pain_severity: null,
        action: "check_in",
        note: "Check-in recorded",
        created_at: at,
      },
    ],
    guidance: {
      support: "Support",
      urgent: "Urgent",
      support_key: "injury.contact_support",
      urgent_key: "injury.emergency_now",
      sources: [],
    },
  });
  const report = readReport(body);
  expect(report.teamId).toBeNull();
  expect(report.severity).toBe(0);
  expect(report.description).toBe("private");
  expect(report.notes[0].text).toBe("Check-in recorded");
});
