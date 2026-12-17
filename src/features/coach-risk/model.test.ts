import { expect, it } from "vitest";
import { prioritize, type RiskAlert } from "./model";

it("keeps severity order and shows unacknowledged flags first within a severity", () => {
  const make = (
    id: string,
    status: RiskAlert["status"],
    acknowledged = false,
  ): RiskAlert => ({
    id,
    status,
    day: "2026-12-17",
    acknowledged,
    athleteId: id,
    name: id,
    reason: id,
  });
  const alerts = [
    make("amber", "amber"),
    make("seen", "red", true),
    make("missing", "insufficient_data"),
    make("new", "red"),
  ];
  expect(prioritize(alerts).map((x) => x.id)).toEqual([
    "new",
    "seen",
    "amber",
    "missing",
  ]);
  expect(alerts[0].id).toBe("amber");
});
