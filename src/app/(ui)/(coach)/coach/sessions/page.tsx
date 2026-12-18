import { z } from "zod";
import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { SessionPlanner } from "@/features/session-planner/dashboard";
import { calendarZone } from "@/features/session-planner/model";
import { sessionTime } from "@/features/heat/model";

export default async function SessionsPage({
  searchParams,
}: PageProps<"/coach/sessions">) {
  const profile = await requireProfile("coach");
  const { team } = await searchParams;
  return (
    <WorkspaceShell
      role="coach"
      name={profile.display_name}
      accountId={profile.id}
    >
      <SessionPlanner
        coachId={profile.id}
        today={sessionTime(calendarZone).date}
        initialTeam={z.uuid().safeParse(team).data}
      />
    </WorkspaceShell>
  );
}
