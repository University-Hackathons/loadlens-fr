import { notFound } from "next/navigation";
import { z } from "zod";
import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { CoachAthleteReview } from "@/features/coach-risk/athlete";

export default async function CoachAthletePage({
  params,
}: PageProps<"/coach/teams/[teamId]/athletes/[athleteId]">) {
  const coach = await requireProfile("coach");
  const scope = z
    .object({ teamId: z.uuid(), athleteId: z.uuid() })
    .safeParse(await params);
  if (!scope.success) notFound();
  return (
    <WorkspaceShell role="coach" name={coach.display_name} accountId={coach.id}>
      <CoachAthleteReview coachId={coach.id} {...scope.data} />
    </WorkspaceShell>
  );
}
