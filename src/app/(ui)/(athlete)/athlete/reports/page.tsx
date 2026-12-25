import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { localDate } from "@/features/offline/model";
import { ReportsDashboard } from "@/features/reports/dashboard";

export default async function Page() {
  const profile = await requireProfile("athlete");
  return (
    <WorkspaceShell
      role="athlete"
      name={profile.display_name}
      accountId={profile.id}
    >
      <ReportsDashboard
        accountId={profile.id}
        coach={false}
        today={localDate(profile.timezone)}
        timezone={profile.timezone}
      />
    </WorkspaceShell>
  );
}
