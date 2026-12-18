import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { AthleteReadiness } from "@/features/readiness/athlete";

export default async function ReadinessPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <AthleteReadiness athleteId={profile.id} />
    </WorkspaceShell>
  );
}
