"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { apiRequest, ApiError } from "@/services/api";
import {
  historyFilters,
  plan,
  trainingLog,
  sessionFields,
  type HistoryFilters,
} from "./schema";

async function request<T>(
  suffix: string,
  schema: z.ZodType<T>,
  method = "GET",
  body?: unknown,
) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest("training-logs" + suffix, schema, {
      method,
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}

export async function listLogs(input: HistoryFilters) {
  const { activity, from, until, offset } = historyFilters.parse(input);
  const query = new URLSearchParams({ offset: String(offset), limit: "20" });
  if (activity) query.set("activity", activity);
  if (from) query.set("start", from);
  if (until) query.set("until", until);
  return request(
    "?" + query,
    z.object({
      items: trainingLog.array(),
      total: z.number().int().nonnegative(),
    }),
  );
}
export async function listPlans() {
  return request("/planned-sessions", plan.array());
}

export async function saveLog(
  raw: unknown,
  target: { id: string } | { idempotency_id: string },
) {
  const fields = sessionFields.safeParse(raw);
  const edit = z.object({ id: z.uuid() }).safeParse(target);
  const create = z.object({ idempotency_id: z.uuid() }).safeParse(target);
  if (!fields.success || (!edit.success && !create.success))
    return { error: "trainingInvalid" } as const;
  try {
    const log = edit.success
      ? await request("/" + edit.data.id, trainingLog, "PATCH", fields.data)
      : await request("", trainingLog, "POST", {
          ...fields.data,
          ...create.data,
        });
    return { log } as const;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      error:
        error.status === 422
          ? "trainingInvalid"
          : error.status === 404 || error.status === 409
            ? "trainingMissing"
            : "trainingError",
    } as const;
  }
}

export async function deleteLog(raw: string) {
  const id = z.uuid().safeParse(raw);
  if (!id.success) return false;
  try {
    await request("/" + id.data, z.void(), "DELETE");
    return true;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return error.status === 404;
  }
}
