"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import { previewSchema, requestSchema, type HeatPlan } from "./schema";

export async function getHeatPreview(input: HeatPlan) {
  const plan = requestSchema.parse(input);
  const client = await supabase(true);
  const accessToken = (await client?.auth.getSession())?.data.session
    ?.access_token;
  if (!accessToken) redirect("/login?expired=1");
  try {
    const result = await apiRequest(
      "heat/assessment?" + new URLSearchParams(plan),
      previewSchema,
      {
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + accessToken },
      },
    );
    const { forecast } = result.assessment;
    if (
      forecast.team_id !== plan.team_id ||
      forecast.venue_id !== plan.venue_id ||
      Date.parse(forecast.session_at) !== Date.parse(plan.session_at)
    ) {
      throw new ApiError("response", "Unexpected heat assessment scope.");
    }
    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
      if (error.status === 404) return null;
    }
    throw error;
  }
}
