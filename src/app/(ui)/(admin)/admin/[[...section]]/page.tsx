import { notFound } from "next/navigation";
import { requireProfile } from "@/features/auth/server";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { AdminWorkspace } from "@/features/admin/workspace";
import { sectionNames } from "@/features/admin/model";

export default async function AdminPage({
  params,
}: PageProps<"/admin/[[...section]]">) {
  const profile = await requireProfile("admin");
  const { section } = await params;
  const view = sectionNames.find(
    (name) => section?.length === 1 && section[0] === name,
  );
  if (section?.length && !view) notFound();
  return (
    <WorkspaceShell
      name={profile.display_name}
      accountId={profile.id}
      role="admin"
    >
      <AdminWorkspace accountId={profile.id} section={view ?? "overview"} />
    </WorkspaceShell>
  );
}
