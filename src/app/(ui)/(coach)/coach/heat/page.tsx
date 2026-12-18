import { z } from "zod";
import { nextAssessmentTime } from "@/features/heat/model";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { HeatAdvisor } from "@/features/heat/advisor";

export default async function HeatAdvisorPage({
  searchParams,
}: PageProps<"/coach/heat">) {
  const profile = await requireProfile("coach");
  const { team, venue, at } = await searchParams;
  const initialAt =
    z.iso.datetime({ offset: true }).safeParse(at).data ?? nextAssessmentTime();
  return (
    <WorkspaceShell
      role="coach"
      name={profile.display_name}
      accountId={profile.id}
    >
      <HeatAdvisor
        coachId={profile.id}
        initialTeam={z.uuid().safeParse(team).data}
        initialVenue={z.uuid().safeParse(venue).data}
        initialAt={initialAt}
      />
    </WorkspaceShell>
  );
}
