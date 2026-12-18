import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { WellnessDashboard } from "@/features/wellness/dashboard";

export default async function AthleteRecoveryPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <WellnessDashboard athleteId={profile.id} />
    </WorkspaceShell>
  );
}
