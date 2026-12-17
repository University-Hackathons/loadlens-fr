"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { apiRequest, ApiError } from "@/services/api";
import {
  entry,
  formSchema,
  shiftDate,
  todayResult,
  type FormValues,
} from "./schema";

async function request<T>(
  suffix: string,
  schema: z.ZodType<T>,
  data?: unknown,
) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest("wellness-logs" + suffix, schema, {
      method: data ? "POST" : "GET",
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
      },
      body: data ? JSON.stringify(data) : undefined,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

export async function getToday() {
  return request("/today", todayResult);
}

export async function listCheckIns(end: string, days: 7 | 30) {
  const date = z.iso.date().parse(end);
  const count = z.union([z.literal(7), z.literal(30)]).parse(days);
  const query = new URLSearchParams({
    start: shiftDate(date, 1 - count),
    until: shiftDate(date, 1),
    limit: String(count),
  });
  return request("?" + query, z.object({ items: entry.array() }));
}

export async function saveCheckIn(
  values: FormValues,
  date: string,
  ticket: string,
) {
  const payload = formSchema
    .extend({ wellness_date: z.iso.date(), idempotency_id: z.uuid() })
    .parse({
      ...values,
      wellness_date: date,
      idempotency_id: ticket,
    });
  try {
    const record = await request("", entry, {
      ...payload,
      notes: payload.notes || null,
      shared_team_id: null,
    });
    return { record } as const;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      error: error.status === 422 ? "dayChanged" : "saveError",
    } as const;
  }
}
