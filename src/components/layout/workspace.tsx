"use client";

import { notFound, usePathname } from "next/navigation";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { useLocale } from "@/i18n/locale";
import { navigation, type Role } from "@/lib/navigation";

// Public preview only. The route selects navigation, never an authenticated identity.
export function Workspace({ role }: { role: Role }) {
  const { copy } = useLocale();
  const pathname = usePathname();
  const current = navigation[role].find((item) => item.href === pathname);
  if (!current) notFound();
  return (
    <WorkspaceShell role={role}>
      <h1 className="page-title">
        {copy[role]} · {copy[current.label]}
      </h1>
      <p className="text-sm text-muted-foreground">{copy.preview}</p>
    </WorkspaceShell>
  );
}
