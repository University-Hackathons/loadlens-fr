"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import type { DateRange } from "./controls";
import { analyticsSchema, readAnalytics, shiftDate } from "./schema";

async function request<T>(path: string, schema: z.ZodType<T>, body?: unknown) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest(path, schema, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

export async function getAnalytics(range?: DateRange) {
  const dates = range
    ? z.object({ start: z.iso.date(), end: z.iso.date() }).parse(range)
    : undefined;
  const query = dates
    ? new URLSearchParams({
        start: dates.start,
        until: shiftDate(dates.end, 1),
      })
    : "";
  return readAnalytics(
    await request(
      "analytics/history" + (query ? "?" + query : ""),
      analyticsSchema,
    ),
  );
}

export async function saveRestDay(day: string) {
  const date = z.iso.date().parse(day);
  try {
    await request("analytics/rest-days", z.void(), { day: date });
    return { saved: true } as const;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      error: error.status === 409 ? "restConflict" : "restError",
    } as const;
  }
}
