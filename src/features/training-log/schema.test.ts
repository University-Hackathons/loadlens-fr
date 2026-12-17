import { expect, it } from "vitest";
import {
  colomboInput,
  fromColomboInput,
  formSchema,
  sessionFields,
} from "./schema";

it("converts Sri Lanka wall time without using the browser timezone", () => {
  const instant = "2025-01-01T00:30:00.000Z";
  expect(colomboInput(new Date(instant))).toBe("2025-01-01T06:00");
  expect(fromColomboInput("2025-01-01T06:00")).toBe(instant);
  expect(fromColomboInput("2025-02-30T06:00")).toBeNull();
});

it("accepts rest and rejects missing effort, future dates and invalid durations", () => {
  const input = {
    activity: "practice",
    duration_minutes: 30,
    rpe: 0,
    session_at: "2025-01-01T09:00",
    notes: "",
    planned_session_id: "",
  };
  expect(formSchema.safeParse(input).success).toBe(true);
  for (const changed of [
    { rpe: undefined },
    { rpe: 11 },
    { duration_minutes: 0 },
    { duration_minutes: 1.2 },
    { session_at: "2099-01-01T06:00" },
  ]) {
    expect(formSchema.safeParse({ ...input, ...changed }).success).toBe(false);
  }
  expect(
    sessionFields.safeParse({
      ...input,
      session_at: "2025-01-01T00:00:00Z",
      notes: null,
      planned_session_id: null,
    }).success,
  ).toBe(true);
});
