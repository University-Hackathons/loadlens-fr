// Wire contract for /api/v1/heat. Date-time strings carry an explicit UTC offset.
import type { ForecastState, HeatStatus } from "@/features/heat/model";

export type HeatPlan = {
  team_id: string;
  venue_id: string;
  session_at: string;
};

export type WeatherHour = {
  time: string;
  temperature_c: number | null;
  relative_humidity_percent: number | null;
  shortwave_radiation_w_m2: number | null;
  wind_speed_m_s: number | null;
};

export type SelectedForecast = HeatPlan & {
  timezone: string;
  provider: "Open-Meteo" | "Synthetic demo";
  fetched_at: string | null;
  expires_at: string | null;
  age_seconds: number | null;
  lead_seconds: number;
  retry_at: string | null;
  freshness: ForecastState;
  issue: string | null;
  selected: WeatherHour | null;
  missing_fields: string[];
  uncertainty: string[];
};

export type ForecastSeries = SelectedForecast & { hourly: WeatherHour[] };

export type VenueAssessment = {
  id: string;
  assessed_at: string;
  forecast: SelectedForecast;
  method: "nws_heat_index_v1";
  heat_index_c: number | null;
  recommendation: HeatStatus;
  reason: string;
  explanation?: { key: string; parameters: Record<string, number | string> };
  rule_version: string | null;
  source: string | null;
  school_directive: string | null;
  caution_c: number | null;
  stop_c: number | null;
  guidance: string[];
  limitations: string[];
};

export type AssessmentPreview = {
  assessment: VenueAssessment;
  hourly: WeatherHour[];
  alternatives: (Pick<
    VenueAssessment,
    "heat_index_c" | "recommendation" | "reason" | "explanation"
  > & { time: string })[];
};

export type HeatHistory = {
  historical: true;
  items: VenueAssessment[];
  limit: number;
  offset: number;
};
