"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/features/auth/server";
import { apiRequest, ApiError } from "@/services/api";
import { dashboardSchema, readDashboard } from "./schema";

export async function getAthleteDashboard() {
  const client = await supabase(true);
  const session = (await client?.auth.getSession())?.data.session;
  if (!session) redirect("/login?expired=1");
  try {
    return readDashboard(
      await apiRequest("dashboard/athlete", dashboardSchema, {
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + session.access_token },
      }),
    );
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?expired=1");
      if (error.status === 403) redirect("/unauthorized");
    }
    throw error;
  }
}
