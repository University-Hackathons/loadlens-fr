"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase } from "@/features/auth/server";
import { apiRequest, ApiError } from "@/services/api";
import {
  team,
  teamDetail,
  venue,
  member,
  invitation,
  secret,
  command,
  type Command,
} from "./schema";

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
    return await apiRequest("teams" + path, schema, {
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
    throw error;
  }
}

export async function listTeams() {
  return request("", team.array());
}
export async function listVenues(teamId: string) {
  return request("/" + z.uuid().parse(teamId) + "/venues", venue.array());
}

export async function listMembers(teamId: string) {
  return request("/" + z.uuid().parse(teamId) + "/members", member.array());
}

export async function loadTeam(teamId: string, coach: boolean) {
  const path = "/" + z.uuid().parse(teamId);
  const [info, venues, members, invitations] = await Promise.all([
    request(path, teamDetail),
    listVenues(teamId),
    coach ? listMembers(teamId) : [],
    coach ? request(path + "/invitations", invitation.array()) : [],
  ]);
  return { info, venues, members, invitations };
}

export async function issueInvitation(teamId: string, replace: boolean) {
  return request(
    "/" + z.uuid().parse(teamId) + "/invitations",
    secret,
    "POST",
    { replace_active: z.boolean().parse(replace) },
  );
}

export async function changeTeam(input: Command) {
  const result = command.safeParse(input);
  if (!result.success) return { error: "invalid" } as const;
  const op = result.data;
  try {
    switch (op.kind) {
      case "createTeam":
        return { selected: (await request("", team, "POST", op.values)).id };
      case "joinTeam":
        return {
          selected: (
            await request(
              "/join",
              team,
              "POST",
              op.value.includes("/") ? { link: op.value } : { code: op.value },
            )
          ).id,
        };
      case "editTeam":
        await request("/" + op.id, team, "PATCH", op.values);
        break;
      case "addVenue":
        await request("/" + op.id + "/venues", venue, "POST", op.values);
        break;
      case "editVenue":
        await request(
          "/" + op.id + "/venues/" + op.venue,
          venue,
          "PATCH",
          op.values,
        );
        break;
      case "removeVenue":
        await request("/" + op.id + "/venues/" + op.venue, z.void(), "DELETE");
        break;
      case "removeAthlete":
        await request(
          "/" + op.id + "/members/" + op.athlete,
          z.void(),
          "DELETE",
        );
        break;
      case "archiveTeam":
        await request("/" + op.id, z.void(), "DELETE");
        return { selected: null };
      case "revokeInvite":
        await request(
          "/" + op.id + "/invitations/" + op.invitation,
          z.void(),
          "DELETE",
        );
        break;
      case "leaveTeam":
        await request("/" + op.id + "/members/me", z.void(), "DELETE");
        break;
    }
    return { selected: op.kind === "leaveTeam" ? null : op.id };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    if (op.kind === "joinTeam") {
      if (e.status === 409) return { error: "joinConflict" } as const;
      if (e.status === 404 || e.status === 422)
        return { error: "invalidCode" } as const;
    }
    if (e.status === 403) return { error: "unauthorized" } as const;
    if (e.status === 422) return { error: "invalid" } as const;
    return { error: "teamError" } as const;
  }
}
