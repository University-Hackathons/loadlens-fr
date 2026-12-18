"use client";

import { notFound, usePathname } from "next/navigation";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { useLocale } from "@/i18n/locale";
import { navigation, type Role } from "@/lib/navigation";

export function Workspace({
  role,
  name,
  accountId,
}: {
  role: Role;
  name: string;
  accountId: string;
}) {
  const { copy } = useLocale();
  const pathname = usePathname();
  const current = navigation[role].find((item) => item.href === pathname);
  if (!current) notFound();
  return (
    <WorkspaceShell name={name} role={role} accountId={accountId}>
      <h1 className="page-title">
        {copy[role]} · {copy[current.label]}
      </h1>
    </WorkspaceShell>
  );
}
