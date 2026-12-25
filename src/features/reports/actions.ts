"use server";

import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest, apiUrl } from "@/services/api";
import { reportPath, reportSchema, type Filters } from "./schema";

export async function getReport(filters: Filters) {
  const path = reportPath(filters);
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) return { status: "expired" } as const;
  try {
    const report = await apiRequest(path, reportSchema, {
      headers: { Authorization: "Bearer " + session.access_token },
      redirect: "error",
      cache: "no-store",
    });
    if (report.team_id !== (filters.teamId ?? null))
      throw new Error("Unexpected report scope");
    return { status: "ready", report } as const;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      return { status: "expired" } as const;
    if (error instanceof ApiError && [403, 404].includes(error.status ?? 0))
      return { status: "unavailable" } as const;
    throw error;
  }
}

export async function exportCoachReport(filters: Filters) {
  if (!filters.teamId) return null;
  const url = apiUrl(reportPath(filters, true));
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) return null;

  const response = await fetch(url, {
    headers: {
      Authorization: "Bearer " + session.access_token,
      Accept: "text/csv",
    },
    redirect: "error",
    cache: "no-store",
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("text/csv")
  )
    return null;
  return response.text();
}
