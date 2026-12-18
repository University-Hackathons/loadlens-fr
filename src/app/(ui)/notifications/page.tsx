import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { requireProfile } from "@/features/auth/server";
import { NotificationInbox } from "@/features/notifications/inbox";

export default async function NotificationsPage() {
  const profile = await requireProfile("settings");
  return (
    <WorkspaceShell
      role={profile.role}
      name={profile.display_name}
      accountId={profile.id}
    >
      <NotificationInbox
        accountId={profile.id}
        role={profile.role}
        timezone={profile.timezone}
      />
    </WorkspaceShell>
  );
}
