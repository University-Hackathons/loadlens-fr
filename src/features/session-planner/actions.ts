"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { apiRequest, ApiError } from "@/services/api";
import {
  calendarSchema,
  planInput,
  projectionSchema,
  readProjection,
  readSession,
  sessionSchema,
  type PlannerInput,
} from "./schema";
import type { CalendarMode } from "./model";

async function request<T>(
  suffix: string,
  schema: z.ZodType<T>,
  method = "GET",
  body?: object,
) {
  const client = await supabase(true);
  const token = (await client?.auth.getSession())?.data.session?.access_token;
  if (!token) redirect("/login?expired=1");
  try {
    return await apiRequest("planned-sessions" + suffix, schema, {
      method,
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

function scope(teamId: string) {
  return new URLSearchParams({ team_id: z.uuid().parse(teamId) });
}

export async function getCalendar(
  teamId: string,
  date: string,
  mode: CalendarMode,
) {
  const query = scope(teamId);
  query.set("day", z.iso.date().parse(date));
  query.set("period", z.enum(["week", "month"]).parse(mode));
  const result = await request("?" + query, calendarSchema);
  if (result.items.some((item) => item.team_id !== teamId))
    throw new ApiError("response", "Unexpected session scope.");
  return result.items.map(readSession);
}

export async function previewSession(
  teamId: string,
  input: PlannerInput,
  replacesId?: string,
) {
  const payload = {
    ...planInput.parse(input),
    team_id: z.uuid().parse(teamId),
    ...(replacesId && { replaces_id: z.uuid().parse(replacesId) }),
  };
  return readProjection(
    await request("/preview", projectionSchema, "POST", payload),
  );
}

export async function saveSession(
  teamId: string,
  input: PlannerInput,
  status: "draft" | "scheduled",
  existingId?: string,
) {
  const payload = {
    ...planInput.parse(input),
    status: z.enum(["draft", "scheduled"]).parse(status),
  };
  const response = existingId
    ? await request(
        "/" + z.uuid().parse(existingId) + "?" + scope(teamId),
        sessionSchema,
        "PATCH",
        payload,
      )
    : await request("", sessionSchema, "POST", {
        ...payload,
        team_id: z.uuid().parse(teamId),
      });
  if (response.team_id !== teamId)
    throw new ApiError("response", "Unexpected session scope.");
  return readSession(response);
}

export async function cancelSession(teamId: string, existingId: string) {
  const response = await request(
    "/" + z.uuid().parse(existingId) + "/cancel?" + scope(teamId),
    sessionSchema,
    "POST",
  );
  if (response.team_id !== teamId || response.id !== existingId)
    throw new ApiError("response", "Unexpected session scope.");
  return readSession(response);
}
