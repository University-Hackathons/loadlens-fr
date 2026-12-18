export type HeatStatus = "GO" | "CAUTION" | "STOP" | "UNKNOWN";
export type ForecastState = "fresh" | "stale" | "unavailable";
export type SessionTime = { date: string; time: string };
export type Weather = {
  temperature: number | null;
  humidity: number | null;
  solar: number | null;
  wind: number | null;
};
export type Guidance = { text: string; source: string | null };
export type HeatAssessment = {
  status: HeatStatus;
  estimated: number | null;
  method: string | null;
  officialClosure: boolean;
  directive: string | null;
  source: string | null;
  version: string | null;
  threshold: number | null;
  rules: { id: string; text: string }[];
  guidance: { hydration: Guidance | null; rest: Guidance | null };
};
export type HeatSlot = {
  at: string;
  officialClosure: boolean;
  estimated: number | null;
  status: HeatStatus;
};
export type HeatForecast = {
  state: ForecastState;
  sourceState: ForecastState;
  source: string | null;
  updatedAt: string | null;
  expiresAt: string | null;
  selectedAt: string | null;
  zone: string;
  weather: Weather | null;
  assessment: HeatAssessment;
  hours: (HeatSlot & { weather: Weather })[];
  alternatives: HeatSlot[];
  missingMetrics: (keyof Weather)[];
};

export function sessionTime(zone: string, instant = new Date()): SessionTime {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;
  return {
    date: [read("year"), read("month"), read("day")].join("-"),
    time: [read("hour"), read("minute")].join(":"),
  };
}

export function visibleStatus(
  state: ForecastState,
  status: HeatStatus,
  officialClosure = false,
): HeatStatus {
  return state === "fresh" || (status === "STOP" && officialClosure)
    ? status
    : "UNKNOWN";
}

// IANA zones can skip or repeat local times. Accept precisely one matching instant.
export function venueInstant(local: SessionTime, zone: string) {
  const nominal = Date.parse(local.date + "T" + local.time + ":00Z");
  if (!Number.isFinite(nominal)) return null;
  const hour = 3_600_000;
  const offsets = new Set(
    [-36, 0, 36].map((delta) => {
      const sample = nominal + delta * hour;
      const parts = sessionTime(zone, new Date(sample));
      return Date.parse(parts.date + "T" + parts.time + ":00Z") - sample;
    }),
  );
  const matches = [...offsets]
    .map((offset) => new Date(nominal - offset))
    .filter((candidate) => {
      const roundTrip = sessionTime(zone, candidate);
      return roundTrip.date === local.date && roundTrip.time === local.time;
    });
  return matches.length === 1 ? matches[0].toISOString() : null;
}

export function nextAssessmentTime(now = Date.now()) {
  return new Date(Math.ceil((now + 60_000) / 60_000) * 60_000).toISOString();
}
