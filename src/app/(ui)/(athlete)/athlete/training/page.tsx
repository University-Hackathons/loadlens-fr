import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { TrainingDashboard } from "@/features/training-log/dashboard";

export default async function TrainingPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <TrainingDashboard athleteId={profile.id} />
    </WorkspaceShell>
  );
}
