"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { apiUrl } from "@/services/api";
import {
  account,
  audit,
  command,
  institution,
  overview,
  team,
  type Command,
} from "./model";
import type { Filters } from "./table";

const filterInput = z.object({
  search: z.string().max(100),
  status: z.string().max(100),
  offset: z.number().int().min(0).max(10000000),
  limit: z.number().int().min(1).max(100),
});
async function request(path: string, data?: Command) {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  const response = await fetch(apiUrl("admin/" + path), {
    method: data ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + session.access_token,
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
    redirect: "error",
  });
  if (response.status === 401) redirect("/login?expired=1");
  if (response.status === 403) redirect("/unauthorized");
  return response;
}

async function list<T>(
  path: string,
  schema: z.ZodType<T>,
  raw: Filters,
  extra: Record<string, string>,
) {
  const input = filterInput.parse(raw);
  const query = new URLSearchParams({
    offset: String(input.offset),
    limit: String(input.limit),
    search: input.search,
    ...extra,
  });
  const response = await request(path + "?" + query);
  if (!response.ok) throw new Error("Admin request failed");
  return {
    items: z.array(schema).parse(await response.json()),
    total: z.coerce
      .number()
      .int()
      .nonnegative()
      .parse(response.headers.get("X-Total-Count") ?? undefined),
  };
}
export async function getOverview() {
  const response = await request("stats");
  if (!response.ok) throw new Error("Admin overview unavailable");
  return overview.parse(await response.json());
}
export async function listAccounts(
  section: "users" | "coaches" | "privacy",
  input: Filters,
) {
  const filters = filterInput.parse(input);
  return list("users", account, filters, {
    queue:
      section === "coaches"
        ? "pending_coach"
        : section === "privacy"
          ? "deletion"
          : filters.status || "all",
    review: section === "privacy" ? filters.status || "all" : "all",
  });
}
export async function listTeams(input: Filters) {
  return list("teams", team, input, { status: input.status || "all" });
}
export async function listInstitutions(input: Filters) {
  return list("institutions", institution, input, {
    status: input.status || "all",
  });
}
export async function listAudit(input: Filters) {
  return list("audit", audit, input, { action: input.status });
}
export async function runCommand(value: Command) {
  const response = await request("actions", command.parse(value));
  if (response.status === 204) return "ok";
  if (response.status === 409) return "conflict";
  return "error";
}
