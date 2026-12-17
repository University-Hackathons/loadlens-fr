import { ResumeInvite } from "@/features/teams/incoming";
import { requireProfile } from "@/features/auth/server";
import { Workspace } from "@/components/layout/workspace";
export default async function AthletePage() {
  const profile = await requireProfile("athlete");
  return (
    <>
      <ResumeInvite />
      <Workspace
        athleteId={profile.id}
        name={profile.display_name}
        role="athlete"
      />
    </>
  );
}
