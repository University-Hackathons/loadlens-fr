import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { AnalyticsDashboard } from "@/features/analytics/dashboard";

export default async function AthleteAnalyticsPage() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <AnalyticsDashboard athleteId={profile.id} />
    </WorkspaceShell>
  );
}
