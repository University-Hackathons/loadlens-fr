import { requireProfile } from "@/features/auth/server";
import { Workspace } from "@/components/layout/workspace";
export default async function AdminPage() {
  const profile = await requireProfile("admin");
  return (
    <Workspace
      name={profile.display_name}
      accountId={profile.id}
      role="admin"
    />
  );
}
