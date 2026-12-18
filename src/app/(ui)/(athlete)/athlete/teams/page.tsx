import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { TeamsDashboard } from "@/features/teams/dashboard";
import { z } from "zod";
export default async function TeamPage({
  searchParams,
}: PageProps<"/athlete/teams">) {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <TeamsDashboard
        userId={profile.id}
        coach={false}
        initialTeam={z.uuid().safeParse((await searchParams).team).data}
      />
    </WorkspaceShell>
  );
}
