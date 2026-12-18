import { requireProfile } from "@/features/auth/server";
import { Workspace } from "@/components/layout/workspace";

export default async function AthleteSectionPage() {
  const profile = await requireProfile("athlete");
  return (
    <Workspace
      name={profile.display_name}
      accountId={profile.id}
      role="athlete"
    />
  );
}
