import { ResumeInvite } from "@/features/teams/incoming";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { AthleteDashboard } from "@/features/athlete-dashboard/dashboard";

export default async function AthletePage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <ResumeInvite />
      <AthleteDashboard athleteId={profile.id} name={profile.display_name} />
    </WorkspaceShell>
  );
}
