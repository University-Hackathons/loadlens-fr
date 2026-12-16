import { requireProfile } from "@/features/auth/server";
import { Workspace } from "@/components/layout/workspace";
export default async function AthletePage() {
  const profile = await requireProfile("athlete");
  return <Workspace name={profile.display_name} role="athlete" />;
}
