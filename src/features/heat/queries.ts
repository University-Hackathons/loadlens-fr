"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listVenues } from "@/features/teams/actions";
import { getHeatPreview } from "./actions";
import { visibleStatus, type HeatForecast } from "./model";
import type { HeatPlan } from "./schema";

export function useTeamVenues(coachId: string, teamId: string | undefined) {
  return useQuery({
    queryKey: ["heat-venues", coachId, teamId],
    queryFn: () => listVenues(teamId!),
    enabled: !!teamId,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useHeatPreview(coachId: string, plan: HeatPlan | null) {
  return useQuery({
    queryKey: ["heat-preview", coachId, plan],
    queryFn: () => getHeatPreview(plan!),
    enabled: !!plan,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

function useDeadlinePassed(deadline: string | null | undefined) {
  const [ended, setEnded] = useState<string>();
  useEffect(() => {
    if (!deadline) return;
    const timeout = window.setTimeout(
      () => setEnded(deadline),
      Math.max(0, Date.parse(deadline) - Date.now()),
    );
    return () => window.clearTimeout(timeout);
  }, [deadline]);
  return !!ended && ended === deadline;
}

export function useHeatDecision(forecast: HeatForecast | null) {
  const fresh = forecast?.state === "fresh";
  const sessionPassed = useDeadlinePassed(fresh ? forecast.selectedAt : null);
  const hasSource = forecast?.sourceState === "fresh";
  const expired = useDeadlinePassed(hasSource ? forecast.expiresAt : null);
  const sourceState = expired
    ? "stale"
    : (forecast?.sourceState ?? "unavailable");
  const state = fresh && expired ? "stale" : (forecast?.state ?? "unavailable");
  const status = visibleStatus(
    sessionPassed ? "unavailable" : state,
    forecast?.assessment.status ?? "UNKNOWN",
    forecast?.assessment.officialClosure,
  );
  return { state, sourceState, status, sessionPassed };
}
