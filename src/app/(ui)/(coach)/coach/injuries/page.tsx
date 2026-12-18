import { z } from "zod";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { CoachInjuryInbox } from "@/features/injury/coach";

export default async function CoachInjuriesPage({
  searchParams,
}: PageProps<"/coach/injuries">) {
  const profile = await requireProfile("coach");
  const { team } = await searchParams;
  return (
    <WorkspaceShell
      role="coach"
      name={profile.display_name}
      accountId={profile.id}
    >
      <CoachInjuryInbox
        coachId={profile.id}
        initialTeam={z.uuid().safeParse(team).data}
      />
    </WorkspaceShell>
  );
}
