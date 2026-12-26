import { describe, expect, it } from "vitest";
import { command, account } from "./model";

const target = "937c7668-ab98-4396-b2d8-3d611ead1587";

describe("admin API boundaries", () => {
  it("rejects privilege changes and unexpected fields", () => {
    expect(
      command.safeParse({ action: "approve", target, role: "admin" }).success,
    ).toBe(false);
    expect(command.safeParse({ action: "grant_admin", target }).success).toBe(
      false,
    );
    expect(
      command.safeParse({
        action: "guardian",
        target,
        evidence: "private text",
      }).success,
    ).toBe(false);
  });
  it("keeps consent kinds and drops evidence from directory data", () => {
    const result = account.parse({
      id: target,
      display_name: "Player",
      role: "athlete",
      status: "active",
      consents: ["assent", "guardian"],
      reviewed_at: null,
      deletion_requested_at: null,
      evidence_ref: "private",
    });
    expect(result.consents).toEqual(["assent", "guardian"]);
    expect(result).not.toHaveProperty("evidence_ref");
  });
});
