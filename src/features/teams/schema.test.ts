import { expect, it } from "vitest";
import { details, member, joinInput, locationFields, command } from "./schema";

it("rejects incomplete team details and unsafe venue coordinates", () => {
  const team = {
    name: " College ",
    institution: "School",
    sport: "Cricket",
    description: "",
  };
  expect(details.parse(team).name).toBe("College");
  expect(details.safeParse({ ...team, sport: " " }).success).toBe(false);
  const venue = {
    name: "Ground",
    latitude: 7,
    longitude: 80,
    timezone: "Asia/Colombo",
  };
  expect(locationFields.safeParse(venue).success).toBe(true);
  for (const bad of [
    { latitude: 91 },
    { longitude: -181 },
    { timezone: "Nowhere" },
  ])
    expect(locationFields.safeParse({ ...venue, ...bad }).success).toBe(false);
  expect(command.safeParse({ kind: "leaveTeam", id: "../other" }).success).toBe(
    false,
  );
});

it("accepts the case-sensitive join code and full fragment invitation", () => {
  const code = "aB_9-z78".repeat(4);
  expect(joinInput.parse(" " + code + " ")).toBe(code);
  expect(joinInput.parse("https://example.org/join#invite=" + code)).toContain(
    code,
  );
  for (const bad of [
    "",
    code + "*",
    code.slice(1),
    "https://example.org/?invite=" + code,
  ])
    expect(joinInput.safeParse(bad).success).toBe(false);
});

it("limits roster output to the membership allowlist", () => {
  const allowed = {
    athlete_id: crypto.randomUUID(),
    display_name: "Test",
    status: "active",
    updated_at: new Date().toISOString(),
  };
  expect(
    member.parse({
      ...allowed,
      wellness: 1,
      injury: true,
      email: "test@example.org",
    }),
  ).toEqual(allowed);
});
