import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { TeamsDashboard } from "@/features/teams/dashboard";
export default async function TeamPage() {
  const profile = await requireProfile("coach");
  return (
    <WorkspaceShell
      role="coach"
      name={profile.display_name}
      accountId={profile.id}
    >
      <TeamsDashboard userId={profile.id} coach={true} />
    </WorkspaceShell>
  );
}
