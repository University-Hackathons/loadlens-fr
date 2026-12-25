import { describe, expect, it } from "vitest";
import { command, optionalCapacity } from "./model";

const target = "0f3ebc33-46da-4838-b06d-8d851c0683af";

describe("admin action validation", () => {
  it("requires an account identifier for approval", () => {
    expect(command.safeParse({ action: "approve", target }).success).toBe(true);
    expect(command.safeParse({ action: "approve" }).success).toBe(false);
  });

  it("accepts only an opaque guardian verification reference", () => {
    expect(
      command.safeParse({ action: "guardian", target, evidence: target })
        .success,
    ).toBe(true);
    expect(
      command.safeParse({ action: "guardian", target, evidence: "attachment" })
        .success,
    ).toBe(false);
  });

  it("supports removing platform caps and rejects invalid team limits", () => {
    expect(
      command.parse({
        action: "limits",
        accounts: optionalCapacity(" "),
        teams_per_coach: optionalCapacity("12"),
      }),
    ).toEqual({ action: "limits", accounts: null, teams_per_coach: 12 });
    for (const athlete_limit of [0, -1, 1.5, NaN, Infinity, 10000001]) {
      expect(
        command.safeParse({ action: "team_limit", target, athlete_limit })
          .success,
      ).toBe(false);
    }
  });
});
