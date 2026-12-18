import { z } from "zod";
import { nextAssessmentTime } from "@/features/heat/model";
import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { CoachRiskDashboard } from "@/features/coach-risk/dashboard";

export default async function CoachPage({ searchParams }: PageProps<"/coach">) {
  const profile = await requireProfile("coach");
  const { team } = await searchParams;
  return (
    <WorkspaceShell
      role="coach"
      name={profile.display_name}
      accountId={profile.id}
    >
      <CoachRiskDashboard
        coachId={profile.id}
        heatAt={nextAssessmentTime()}
        initialTeam={z.uuid().safeParse(team).data}
      />
    </WorkspaceShell>
  );
}
