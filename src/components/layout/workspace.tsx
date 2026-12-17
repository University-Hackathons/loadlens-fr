"use client";

import Link from "next/link";
import { AthleteReadiness } from "@/features/readiness/athlete";
import { ChartNoAxesCombined, HeartPulse, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { analyticsCopy } from "@/features/analytics/copy";
import { wellnessCopy } from "@/features/wellness/copy";
import { trainingCopy } from "@/features/training-log/copy";
import { notFound, usePathname } from "next/navigation";
import { WorkspaceShell } from "@/components/auth/components/authenticated-shell";
import { useLocale } from "@/i18n/locale";
import { navigation, type Role } from "@/lib/navigation";

export function Workspace({
  role,
  name,
  athleteId,
}: {
  role: Role;
  name: string;
  athleteId?: string;
}) {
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
        <div className="flex flex-wrap gap-2">
          <Link
            href="/athlete/training#quick-log"
            className={buttonVariants({ className: "min-h-12" })}
          >
            <Plus />
            {trainingCopy(locale).text("quickLog")}
          </Link>
          <Link
            href="/athlete/recovery"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-12",
            })}
          >
            <HeartPulse />
            {wellnessCopy(locale)("title")}
          </Link>
          <Link
            href="/athlete/analytics"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-12",
            })}
          >
            <ChartNoAxesCombined />
            {analyticsCopy(locale)("title")}
          </Link>
        </div>
      )}
      {role === "athlete" && pathname === "/athlete" && athleteId && (
        <AthleteReadiness athleteId={athleteId} compact />
      )}
    </WorkspaceShell>
  );
}
