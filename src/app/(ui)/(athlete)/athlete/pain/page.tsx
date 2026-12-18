import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { sessionTime } from "@/features/heat/model";
import { AthletePainDashboard } from "@/features/injury/athlete";

export default async function AthletePainPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <AthletePainDashboard
        athleteId={profile.id}
        today={sessionTime(profile.timezone).date}
      />
    </WorkspaceShell>
  );
}
