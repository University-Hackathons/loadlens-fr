import { requireProfile } from "@/features/auth/server";
import { Workspace } from "@/components/layout/workspace";
export default async function CoachPage() {
  const profile = await requireProfile("coach");
  return (
    <Workspace
      name={profile.display_name}
      accountId={profile.id}
      role="coach"
    />
  );
}
