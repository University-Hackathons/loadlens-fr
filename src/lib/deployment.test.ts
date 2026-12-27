import { describe, expect, it } from "vitest";
import { validatesProduction } from "./deployment";

const valid = {
  SITE_URL: "https://app.example.com",
  NEXT_PUBLIC_API_URL: "https://api.example.com/api/v1",
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
};

describe("Vercel production configuration", () => {
  it("accepts HTTPS deployment variables and optional push", () => {
    expect(validatesProduction(valid)).toEqual([]);
  });
  it("rejects invalid endpoints, privileged keys, and partial push configuration", () => {
    expect(
      validatesProduction({
        ...valid,
        SITE_URL: "https://app.example.com/login",
        NEXT_PUBLIC_API_URL: "http://localhost:8000/api/v1",
        SUPABASE_URL: "https://user:pass@project.supabase.co",
        SUPABASE_PUBLISHABLE_KEY: "sb_secret_fixture",
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fixture",
      }),
    ).toEqual([
      "SITE_URL",
      "NEXT_PUBLIC_API_URL",
      "SUPABASE_URL",
      "SUPABASE_PUBLISHABLE_KEY",
      "NEXT_PUBLIC_FIREBASE_API_KEY",
      "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
      "NEXT_PUBLIC_FIREBASE_APP_ID",
      "NEXT_PUBLIC_FIREBASE_VAPID_KEY",
    ]);
  });
});
