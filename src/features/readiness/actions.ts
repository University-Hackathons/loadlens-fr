"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import { assessmentSchema, historySchema } from "./schema";

async function request<T>(path: string, schema: z.ZodType<T>) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest("readiness/" + path, schema, {
      cache: "no-store",
      redirect: "error",
      headers: { Authorization: "Bearer " + session.access_token },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

export async function getReadiness() {
  return request("me", assessmentSchema);
}

const teamScope = z.object({ athlete_id: z.uuid(), team_id: z.uuid() });
type TeamScope = z.infer<typeof teamScope>;

export async function getReadinessHistory(scope?: TeamScope) {
  const query = scope ? new URLSearchParams(teamScope.parse(scope)) : "";
  return request("history" + (query ? "?" + query : ""), historySchema);
}

export async function getTeamReadiness(scope: TeamScope) {
  const { athlete_id, team_id } = teamScope.parse(scope);
  return request(
    "athletes/" + athlete_id + "?" + new URLSearchParams({ team_id }),
    assessmentSchema,
  );
}
