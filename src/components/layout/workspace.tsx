"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { trainingCopy } from "@/features/training-log/copy";
import { notFound, usePathname } from "next/navigation";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { useLocale } from "@/i18n/locale";
import { navigation, type Role } from "@/lib/navigation";

export function Workspace({ role, name }: { role: Role; name: string }) {
  const { copy, locale } = useLocale();
  const pathname = usePathname();
  const current = navigation[role].find((item) => item.href === pathname);
  if (!current) notFound();
  return (
    <WorkspaceShell name={name} role={role}>
      <h1 className="page-title">
        {copy[role]} · {copy[current.label]}
      </h1>
      {role === "athlete" && pathname === "/athlete" && (
        <div>
          <Link
            href="/athlete/training#quick-log"
            className={buttonVariants({ className: "min-h-12" })}
          >
            <Plus />
            {trainingCopy(locale).text("quickLog")}
          </Link>
        </div>
      )}
    </WorkspaceShell>
  );
}
