import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { TeamsDashboard } from "@/features/teams/dashboard";
export default async function TeamPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell role="athlete" name={profile.display_name}>
      <TeamsDashboard userId={profile.id} coach={false} />
    </WorkspaceShell>
  );
}
