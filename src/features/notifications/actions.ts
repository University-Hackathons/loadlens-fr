"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import {
  inboxSchema,
  noticeSchema,
  preferencesSchema,
  deviceSchema,
  type Preferences,
} from "./model";

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  method = "GET",
  body?: unknown,
) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return await apiRequest(path, schema, {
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
    if (error instanceof ApiError && error.status === 401)
      redirect("/login?expired=1");
    if (error instanceof ApiError && error.status === 403)
      redirect("/unauthorized");
    throw error;
  }
}

export async function getInbox(unreadOnly = false, offset = 0, limit = 25) {
  z.object({
    unreadOnly: z.boolean(),
    offset: z.number().int().min(0).max(100000),
    limit: z.number().int().min(1).max(100),
  }).parse({ unreadOnly, offset, limit });
  return request(
    `notifications?unread_only=${unreadOnly}&offset=${offset}&limit=${limit}`,
    inboxSchema,
  );
}
export async function markNotice(id: string, read: boolean) {
  return request("notifications/" + z.uuid().parse(id), noticeSchema, "PATCH", {
    read: z.boolean().parse(read),
  });
}
export async function markAll() {
  return request(
    "notifications/read-all",
    z.object({ unread_count: z.number().int().nonnegative() }),
    "POST",
  );
}
export async function getPreferences() {
  return request("notification-preferences", preferencesSchema);
}
export async function updatePreferences(patch: Partial<Preferences>) {
  return request(
    "notification-preferences",
    preferencesSchema,
    "PATCH",
    preferencesSchema.partial().strict().parse(patch),
  );
}
export async function listDevices() {
  return request("push-subscriptions", z.array(deviceSchema));
}
export async function registerDevice(token: string) {
  const valid = z
    .string()
    .min(32)
    .max(2048)
    .regex(/^[A-Za-z0-9_:.-]+$/)
    .parse(token);
  return request("push-subscriptions", deviceSchema, "POST", { token: valid });
}
export async function removeDevice(id: string) {
  return request(
    "push-subscriptions/" + z.uuid().parse(id),
    z.void(),
    "DELETE",
  );
}
export async function removeCurrentSession() {
  return request("push-subscriptions/session", z.void(), "DELETE");
}
