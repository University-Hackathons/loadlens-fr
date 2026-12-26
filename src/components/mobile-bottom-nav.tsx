"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";
import { navigation, type Role, type NavItem } from "@/lib/navigation";
import { useLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";

export function MobileBottomNav({ role }: { role: Role }) {
  const { copy } = useLocale();
  const pathname = usePathname();
  const tabs: NavItem[] = [
    ...(role === "admin" ? navigation.admin.slice(0, 3) : navigation[role]),
    { href: "/settings", label: "settings", icon: UserRound },
  ];
  return (
    <nav
      aria-label={copy.navigation}
      data-slot="mobile-nav"
      data-testid="mobile-bottom-nav"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`,
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.href === pathname;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium no-underline transition-colors",
                  active
                    ? "bg-accent/60 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="relative">
                  <Icon
                    className="size-5"
                    strokeWidth={active ? 2.4 : 2}
                    aria-hidden
                  />
                </span>
                <span className="max-w-full truncate">{copy[tab.label]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
