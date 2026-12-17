"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import type { CoachingInput, ReviewScope } from "./model";
import {
  actionInput,
  detailSchema,
  actionSchema,
  flagInput,
  rosterInput,
  rosterSchema,
  scopeSchema,
  type RosterInput,
} from "./schema";

async function request<T>(path: string, schema: z.ZodType<T>, body?: object) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest(path, schema, {
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + session.access_token,
        ...(body && { "Content-Type": "application/json" }),
      },
      ...(body && { method: "POST", body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

function base(teamId: string) {
  return "teams/" + z.uuid().parse(teamId) + "/dashboard/athletes";
}

function athletePath(input: ReviewScope) {
  const { teamId, athleteId } = scopeSchema.parse(input);
  return base(teamId) + "/" + athleteId;
}

async function read<T>(path: string, schema: z.ZodType<T>) {
  try {
    return await request(path, schema);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function save(path: string, body: object) {
  try {
    await request(path, actionSchema, body);
    return { error: null };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 409) return { error: "changed" as const };
    if (error.status === 404) return { error: "unavailable" as const };
    return { error: "mutationError" as const };
  }
}

export async function getCoachDashboard(
  teamId: string,
  input: RosterInput = { offset: 0, limit: 25 },
) {
  const { offset, limit, name, status } = rosterInput.parse(input);
  const query = new URLSearchParams({
    offset: String(offset),
    limit: String(limit),
  });
  if (name) query.set("name", name);
  if (status) query.set("status", status);
  const result = await read(base(teamId) + "?" + query, rosterSchema);
  return result?.team.id === teamId ? result : null;
}

export async function getAthleteReview(input: ReviewScope) {
  const result = await read(athletePath(input), detailSchema);
  return result?.team.id === input.teamId &&
    result.athlete.athlete_id === input.athleteId
    ? result
    : null;
}

export async function acknowledgeFlag(
  scope: ReviewScope,
  id: string,
  day: string,
) {
  return save(
    athletePath(scope) + "/acknowledge",
    flagInput.parse({ flag_id: id, day }),
  );
}

export async function recordCoachingAction(
  scope: ReviewScope,
  input: CoachingInput,
) {
  return save(
    athletePath(scope) + "/actions",
    actionInput.parse({
      kind: input.kind,
      note: input.note,
      follow_up_date: input.followUpDate,
    }),
  );
}
