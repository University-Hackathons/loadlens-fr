"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { UserRound } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationBell } from "@/features/notifications/inbox";
import { SignOut } from "@/features/auth/screens";
import { SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { useLocale } from "@/i18n/locale";
import type { Role } from "@/lib/navigation";
import {
  useVerifiedWorkspace,
  useOfflineAccount,
  useOnline,
  useForegroundSync,
} from "@/features/offline/hooks";
import { ConnectionStatus, OfflineLogging } from "@/features/offline/workspace";

// Presentation only. This component does not grant access to protected data.
export function WorkspaceShell({
  name,
  accountId,
  role,
  children,
}: {
  name: string;
  accountId: string;
  role: Role;
  children: ReactNode;
}) {
  const { copy } = useLocale();
  useVerifiedWorkspace(accountId, role);
  const { account } = useOfflineAccount();
  const online = useOnline();
  const athleteAccount =
    role === "athlete" && account?.accountId === accountId
      ? account
      : undefined;
  useForegroundSync(athleteAccount?.accountId);
  return (
    <>
      <AppSidebar role={role} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border bg-card transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex w-full min-w-0 items-center gap-1 px-2 sm:gap-2 sm:px-4 lg:px-6">
            <SidebarTrigger
              className={role === "admin" ? "-ml-1" : "-ml-1 max-md:hidden"}
            />
            <Link
              href="/"
              data-testid="mobile-brand"
              aria-label="LoadLens"
              className="flex min-h-11 shrink-0 items-center gap-2 font-bold whitespace-nowrap text-foreground no-underline md:hidden"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-[11px] text-primary-foreground">
                LL
              </span>
              <span className="max-[350px]:hidden">LoadLens</span>
            </Link>
            <div className="ml-auto flex items-center gap-1 sm:gap-3">
              <NotificationBell accountId={accountId} role={role} />
              <details className="relative">
                <summary
                  aria-label={copy.settings}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-md hover:bg-accent"
                >
                  <UserRound className="size-5" />
                </summary>
                <div className="absolute -right-16 z-50 grid w-52 gap-2 rounded-md border bg-popover p-3 text-sm text-popover-foreground shadow-md">
                  <strong className="truncate">{name}</strong>
                  <Link href="/settings" className="text-primary">
                    {copy.settings}
                  </Link>
                  <SignOut accountId={accountId} />
                </div>
              </details>
              <LanguageSwitcher className="w-20 sm:w-28" />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4 bg-background p-4 text-foreground max-md:pb-[calc(5rem+env(safe-area-inset-bottom))] lg:gap-6 lg:p-6">
          <ConnectionStatus accountId={athleteAccount?.accountId} />
          {!online && athleteAccount ? (
            <OfflineLogging
              key={athleteAccount.accountId}
              account={athleteAccount}
            />
          ) : (
            children
          )}
        </div>
      </SidebarInset>
      <MobileBottomNav role={role} />
    </>
  );
}
