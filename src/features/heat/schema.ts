import { z } from "zod";
import type { AssessmentPreview } from "@/types/heat";
export type { HeatPlan } from "@/types/heat";
import type { Locale } from "@/i18n/locale";
import { heatCopy } from "./copy";
import {
  visibleStatus,
  type ForecastState,
  type HeatForecast,
  type HeatSlot,
} from "./model";

const timestamp = z.iso.datetime({ offset: true });
const status = z.enum(["GO", "CAUTION", "STOP", "UNKNOWN"]);
const explanation = z
  .object({
    key: z.string(),
    parameters: z.record(z.string(), z.union([z.number(), z.string()])),
  })
  .optional();
const optionalNumber = z.number().nullable();
export const requestSchema = z.object({
  team_id: z.uuid(),
  venue_id: z.uuid(),
  session_at: timestamp,
});
const hour = z.object({
  time: timestamp,
  temperature_c: optionalNumber,
  relative_humidity_percent: z.number().min(0).max(100).nullable(),
  shortwave_radiation_w_m2: z.number().nonnegative().nullable(),
  wind_speed_m_s: z.number().nonnegative().nullable(),
});
const timezone = z.string().refine((zone) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
});
const forecast = requestSchema.extend({
  timezone,
  provider: z.enum(["Open-Meteo", "Synthetic demo"]),
  age_seconds: z.number().int().nullable(),
  lead_seconds: z.number().int(),
  retry_at: timestamp.nullable(),
  uncertainty: z.string().array(),
  fetched_at: timestamp.nullable(),
  expires_at: timestamp.nullable(),
  freshness: z.enum(["fresh", "stale", "unavailable"]),
  issue: z.string().nullable(),
  selected: hour.nullable(),
  missing_fields: z.string().array(),
});
export const previewSchema = z.object({
  assessment: z.object({
    forecast,
    id: z.uuid(),
    assessed_at: timestamp,
    limitations: z.string().array(),
    method: z.literal("nws_heat_index_v1"),
    heat_index_c: optionalNumber,
    recommendation: status,
    reason: z.string(),
    explanation,
    rule_version: z.string().nullable(),
    source: z.string().nullable(),
    school_directive: z.string().nullable(),
    caution_c: optionalNumber,
    stop_c: optionalNumber,
    guidance: z.string().array(),
  }),
  hourly: hour.array(),
  alternatives: z
    .object({
      time: timestamp,
      heat_index_c: optionalNumber,
      recommendation: status,
      reason: z.string(),
      explanation,
    })
    .array(),
}) satisfies z.ZodType<AssessmentPreview>;
export type HeatPreview = z.infer<typeof previewSchema>;

const reasons = {
  "heat.official_closure": "closure",
  "heat.stop_threshold": "aboveStop",
  "heat.caution_threshold": "aboveCaution",
  "heat.below_reviewed_thresholds": "belowReviewed",
  "heat.policy_unavailable": "policyUnavailable",
  "heat.outside_method_range": "outsideRange",
  "heat.go_not_authorized": "goDisabled",
  "heat.session_in_past": "practicePassed",
  "heat.incomplete_forecast": "incomplete",
  "heat.rate_limited": "rateLimited",
  "heat.stale_forecast": "stale",
  "heat.provider_unavailable": "unavailable",
  "heat.invalid_forecast": "unavailable",
  "heat.refresh_pending": "unavailable",
  "heat.hour_unavailable": "unavailable",
} as const;

const nata = "https://pmc.ncbi.nlm.nih.gov/articles/PMC4639891/";
function weather(row: z.infer<typeof hour>) {
  return {
    temperature: row.temperature_c,
    humidity: row.relative_humidity_percent,
    solar: row.shortwave_radiation_w_m2,
    wind: row.wind_speed_m_s,
  };
}

export function readHeat(preview: HeatPreview, locale: Locale): HeatForecast {
  const text = heatCopy(locale);
  const { assessment } = preview;
  const { forecast } = assessment;
  const reason =
    reasons[assessment.reason as keyof typeof reasons] ?? "ruleUnavailable";
  const officialClosure = assessment.reason === "heat.official_closure";
  const sourceState: ForecastState =
    !forecast.fetched_at || !forecast.expires_at
      ? "unavailable"
      : forecast.freshness === "stale"
        ? "stale"
        : "fresh";
  const complete = (row: z.infer<typeof hour> | undefined | null) =>
    row && Object.values(weather(row)).every((value) => value != null);
  const hoursByTime = new Map(
    preview.hourly.map((row) => [Date.parse(row.time), row]),
  );
  const alternatives = preview.alternatives.map((slot): HeatSlot => ({
    at: slot.time,
    estimated: slot.heat_index_c,
    status: visibleStatus(
      complete(hoursByTime.get(Date.parse(slot.time))) &&
        slot.heat_index_c != null
        ? sourceState
        : "unavailable",
      slot.recommendation,
      slot.reason === "heat.official_closure",
    ),
    officialClosure: slot.reason === "heat.official_closure",
  }));
  const atByHour = new Map(
    alternatives.map((slot) => [Date.parse(slot.at), slot]),
  );
  if (forecast.selected)
    atByHour.set(Date.parse(forecast.selected.time), {
      at: forecast.selected.time,
      estimated: assessment.heat_index_c,
      status: visibleStatus(
        forecast.freshness === "fresh" &&
          !forecast.issue &&
          !forecast.missing_fields.length &&
          complete(forecast.selected) &&
          assessment.heat_index_c != null
          ? sourceState
          : "unavailable",
        assessment.recommendation,
        officialClosure,
      ),
      officialClosure,
    });
  return {
    state:
      forecast.freshness === "fresh" &&
      (!forecast.selected ||
        !forecast.fetched_at ||
        !forecast.expires_at ||
        !complete(forecast.selected) ||
        forecast.issue ||
        forecast.missing_fields.length)
        ? "unavailable"
        : forecast.freshness,
    sourceState,
    source:
      forecast.provider === "Synthetic demo"
        ? text("synthetic")
        : forecast.provider,
    updatedAt: forecast.fetched_at,
    expiresAt: forecast.expires_at,
    selectedAt: forecast.session_at,
    zone: forecast.timezone,
    weather: forecast.selected ? weather(forecast.selected) : null,
    missingMetrics: Object.entries({
      temperature_c: "temperature",
      relative_humidity_percent: "humidity",
      shortwave_radiation_w_m2: "solar",
      wind_speed_m_s: "wind",
    } as const).flatMap(([field, key]) =>
      forecast.missing_fields.includes(field) ? [key] : [],
    ),
    assessment: {
      status: assessment.recommendation,
      estimated: assessment.heat_index_c,
      method: text("method"),
      officialClosure,
      directive: assessment.school_directive,
      source: assessment.source,
      version: assessment.rule_version,
      threshold:
        assessment.reason === "heat.stop_threshold"
          ? assessment.stop_c
          : assessment.reason === "heat.caution_threshold"
            ? assessment.caution_c
            : null,
      rules: [{ id: assessment.reason, text: text(reason) }],
      guidance: {
        hydration: assessment.guidance.includes("heat.nata2015.time_to_drink")
          ? { text: text("timeToDrink"), source: nata }
          : null,
        rest: assessment.guidance.includes("heat.nata2015.shaded_breaks")
          ? { text: text("shadedBreaks"), source: nata }
          : null,
      },
    },
    hours: preview.hourly.map((row) => {
      const slot = atByHour.get(Date.parse(row.time));
      return {
        at: row.time,
        weather: weather(row),
        estimated: slot?.estimated ?? null,
        status: slot?.status ?? "UNKNOWN",
        officialClosure: slot?.officialClosure ?? false,
      };
    }),
    alternatives,
  };
}
