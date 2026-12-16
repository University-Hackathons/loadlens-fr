import { describe, it, expect } from "vitest";
import { destination, forms, profileSchema } from "./schema";

const registration = {
  firstName: "Test",
  lastName: "Person",
  email: "test@example.org",
  password: "a-long-password",
  language: "si",
};
const onboarding = {
  display_name: "Test Person",
  language: "ta",
  choice: "athlete",
  age_band: "18_plus",
  consent: true,
};
describe("account forms", () => {
  it.each(["athlete", "coach"])("accepts %s requests", (choice) => {
    expect(forms.register.safeParse({ ...registration, choice }).success).toBe(
      true,
    );
    expect(forms.onboarding.safeParse({ ...onboarding, choice }).success).toBe(
      true,
    );
  });
  it.each([
    { choice: "admin" },
    { choice: "coach", age_band: "under_18" },
    { age_band: undefined },
    { consent: false },
    { language: "xx" },
    { display_name: " " },
  ])("rejects invalid onboarding %j", (data) => {
    expect(forms.onboarding.safeParse({ ...onboarding, ...data }).success).toBe(
      false,
    );
  });
  it("requires verified email input and a numeric recovery code", () => {
    expect(
      forms.login.safeParse({ email: "invalid", password: "" }).success,
    ).toBe(false);
    expect(
      forms.verify.safeParse({ ...registration, code: "123456" }).success,
    ).toBe(true);
    expect(
      forms.reset.safeParse({ ...registration, code: "abc123" }).success,
    ).toBe(false);
    expect(
      forms.reset.safeParse({
        ...registration,
        code: "123456",
        password: "short",
      }).success,
    ).toBe(false);
  });
  it("routes by server status before role", () => {
    const profile = profileSchema.parse({
      id: crypto.randomUUID(),
      role: "athlete",
      status: "pending_coach",
      minor: false,
      language: "en",
      display_name: "Test",
      timezone: "Asia/Colombo",
    });
    expect(destination(profile)).toBe("/pending");
    expect(destination({ ...profile, status: "pending_guardian" })).toBe(
      "/pending",
    );
    for (const role of ["athlete", "coach", "admin"] as const)
      expect(destination({ ...profile, status: "active", role })).toBe(
        "/" + role,
      );
    expect(
      profileSchema.safeParse({ ...profile, role: "unknown" }).success,
    ).toBe(false);
  });
});
