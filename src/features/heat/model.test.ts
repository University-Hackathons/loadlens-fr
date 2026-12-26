import { describe, expect, it } from "vitest";
import { venueInstant, visibleStatus } from "./model";
import { previewSchema, readHeat } from "./schema";

describe("venue-local date and time", () => {
  it("converts Colombo’s half-hour offset and preserves the chosen local date", () => {
    expect(
      venueInstant({ date: "2026-12-18", time: "01:15" }, "Asia/Colombo"),
    ).toBe("2026-12-17T19:45:00.000Z");
  });
  it("rejects skipped and ambiguous DST times instead of guessing", () => {
    expect(
      venueInstant({ date: "2026-03-08", time: "02:30" }, "America/New_York"),
    ).toBeNull();
    expect(
      venueInstant({ date: "2026-11-01", time: "01:30" }, "America/New_York"),
    ).toBeNull();
  });
});

it("displays the four backend states and suppresses forecast advice when stale or unavailable", () => {
  expect(
    ["GO", "CAUTION", "STOP", "UNKNOWN"].map((status) =>
      visibleStatus("fresh", status as "GO" | "CAUTION" | "STOP" | "UNKNOWN"),
    ),
  ).toEqual(["GO", "CAUTION", "STOP", "UNKNOWN"]);
  expect(visibleStatus("stale", "GO")).toBe("UNKNOWN");
  expect(visibleStatus("unavailable", "CAUTION")).toBe("UNKNOWN");
  expect(visibleStatus("stale", "STOP")).toBe("UNKNOWN");
  expect(visibleStatus("unavailable", "STOP", true)).toBe("STOP");
});

const date = "2026-12-18T09:00:00Z";
const hour = {
  time: date,
  temperature_c: 31,
  relative_humidity_percent: 74,
  shortwave_radiation_w_m2: 0,
  wind_speed_m_s: null,
};
const body = {
  assessment: {
    id: "80f04dd9-09a9-4407-97db-1158b8d30f5d",
    assessed_at: date,
    forecast: {
      team_id: "00f74cfd-28ac-4d76-8f44-65e73a644887",
      venue_id: "14df1f39-c909-475a-af57-871dcb2b28d7",
      session_at: date,
      timezone: "Asia/Colombo",
      provider: "Open-Meteo",
      fetched_at: date,
      expires_at: "2026-12-18T09:15:00Z",
      freshness: "fresh",
      age_seconds: 0,
      lead_seconds: 3600,
      retry_at: null,
      uncertainty: [],
      issue: "heat.incomplete_forecast",
      selected: hour,
      missing_fields: ["wind_speed_m_s"],
    },
    method: "nws_heat_index_v1",
    heat_index_c: 36,
    recommendation: "GO",
    reason: "heat.incomplete_forecast",
    rule_version: null,
    source: null,
    school_directive: null,
    caution_c: null,
    stop_c: null,
    guidance: [],
    limitations: [],
  },
  hourly: [hour],
  alternatives: [],
};

it("keeps zero radiation, shows missing wind, and degrades an incomplete recommendation", () => {
  const view = readHeat(previewSchema.parse(body), "en");
  expect(view.weather).toEqual({
    temperature: 31,
    humidity: 74,
    solar: 0,
    wind: null,
  });
  expect(view.missingMetrics).toEqual(["wind"]);
  expect(visibleStatus(view.state, view.assessment.status)).toBe("UNKNOWN");
  expect(view.assessment.guidance).toEqual({ hydration: null, rest: null });
});

it("only shows a reviewed guidance item when its identifier is returned", () => {
  const preview = previewSchema.parse({
    ...body,
    assessment: {
      ...body.assessment,
      guidance: ["heat.nata2015.time_to_drink", "unsupported"],
    },
  });
  const { guidance } = readHeat(preview, "en").assessment;
  expect(guidance.hydration?.source).toMatch(/PMC4639891/);
  expect(guidance.rest).toBeNull();
});

it("keeps valid alternate forecast hours when the selected hour is incomplete", () => {
  const alternate = {
    ...hour,
    time: "2026-12-18T10:00:00Z",
    wind_speed_m_s: 2,
  };
  const preview = previewSchema.parse({
    ...body,
    hourly: [hour, alternate],
    alternatives: [
      {
        time: alternate.time,
        heat_index_c: 30,
        recommendation: "GO",
        reason: "heat.below_reviewed_thresholds",
      },
    ],
  });
  const view = readHeat(preview, "en");
  expect(view.state).toBe("unavailable");
  expect(view.sourceState).toBe("fresh");
  expect(view.hours[0].status).toBe("UNKNOWN");
  expect(view.alternatives[0].status).toBe("GO");
});

it("identifies simulated weather separately from live forecasts", () => {
  const demo = structuredClone(body);
  demo.assessment.forecast.provider = "Synthetic demo";
  demo.assessment.recommendation = "UNKNOWN";
  const preview = previewSchema.parse(demo);
  expect(readHeat(preview, "en").source).toBe("Synthetic demo");
  for (const locale of ["en", "si", "ta"] as const) {
    expect(readHeat(preview, locale).source).not.toBe("Open-Meteo");
  }
});
