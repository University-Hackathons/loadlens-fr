"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import {
  detailSchema,
  followupInput,
  historySchema,
  guidanceSchema,
  readHistory,
  readReport,
  reportInput,
  updateInput,
  type FollowupInput,
  type ReportInput,
  type UpdateInput,
} from "./schema";
import { reportStatuses, type ReportFilter } from "./model";

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  method = "GET",
  body?: object,
) {
  const client = await supabase(true);
  const token = (await client?.auth.getSession())?.data.session?.access_token;
  if (!token) redirect("/login?expired=1");
  try {
    return await apiRequest("injury-reports" + path, schema, {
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
const reportPath = (id: string) => "/" + z.uuid().parse(id);
const teamQuery = (teamId?: string) =>
  teamId ? "?" + new URLSearchParams({ team_id: z.uuid().parse(teamId) }) : "";

async function change(
  path: string,
  method: string,
  body?: object,
  coachScope?: string,
) {
  try {
    const result = await request(path, detailSchema, method, body);
    const report = readReport(result);
    if (coachScope) {
      if (report.teamId !== coachScope) return { error: "changed" } as const;
      report.description = null;
    }
    return { report, error: null } as const;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      error:
        error.status === 422
          ? "invalid"
          : error.status === 404 || error.status === 409
            ? "changed"
            : "error",
    } as const;
  }
}

export async function listReports(
  offset: number,
  filter: ReportFilter,
  teamId?: string,
) {
  const query = new URLSearchParams({
    offset: String(z.number().int().min(0).max(100000).parse(offset)),
    limit: "10",
  });
  if (teamId) query.set("team_id", z.uuid().parse(teamId));
  if (filter !== "all")
    query.set("status", z.enum(reportStatuses).parse(filter));
  const result = readHistory(await request("?" + query, historySchema));
  if (teamId && result.items.some((report) => report.teamId !== teamId))
    throw new ApiError("response", "Unexpected report scope.");
  return result;
}

export async function getReport(id: string, teamId?: string) {
  try {
    const record = readReport(
      await request(reportPath(id) + teamQuery(teamId), detailSchema),
    );
    if (record.id !== id || (teamId && record.teamId !== teamId)) return null;
    if (teamId) record.description = null;
    return record;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createReport(values: ReportInput) {
  const input = reportInput.parse(values);
  return change("", "POST", {
    body_area: input.bodyArea,
    pain_severity: input.severity,
    onset_date: input.onset,
    description: input.description || null,
    consent_version: "injury-v1",
  });
}

export async function updateReport(id: string, values: UpdateInput) {
  const input = updateInput.parse(values);
  if (input.status === "closed")
    return change(reportPath(id) + "/close", "POST");
  return change(reportPath(id), "PATCH", {
    status: input.status,
    pain_severity: input.severity,
  });
}

export async function shareReport(id: string, teamId: string) {
  return change(reportPath(id) + "/share", "POST", {
    team_id: z.uuid().parse(teamId),
    consent_version: "injury-v1",
  });
}

export async function revokeReport(id: string) {
  return change(reportPath(id) + "/share", "DELETE");
}

export async function acknowledgeReport(id: string, teamId: string) {
  return change(
    reportPath(id) + "/acknowledge" + teamQuery(teamId),
    "POST",
    undefined,
    teamId,
  );
}

export async function followUpReport(
  id: string,
  teamId: string,
  values: FollowupInput,
) {
  const input = followupInput.parse(values);
  return change(
    reportPath(id) + "/follow-up" + teamQuery(teamId),
    "POST",
    {
      action: input.action,
      note: input.note || null,
    },
    teamId,
  );
}

export async function getReportGuidance() {
  return apiRequest("injury-reports/guidance", guidanceSchema, {
    cache: "no-store",
    redirect: "error",
  });
}

export async function deleteReport(id: string) {
  try {
    await request(reportPath(id), z.void(), "DELETE");
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return true;
    throw error;
  }
}
