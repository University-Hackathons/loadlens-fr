"use client";

import { BackLink } from "@/components/ui/back-link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLocale } from "@/i18n/locale";
import type { ReactNode } from "react";

export default function AuthContainer({ children }: { children: ReactNode }) {
  const { copy } = useLocale();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="action-group justify-between border-b bg-card px-3 py-2 sm:px-6">
        <BackLink href="/" className="flex-1">
          {copy.back}
        </BackLink>
        <LanguageSwitcher />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-8">
        <div className="flex items-center justify-center gap-2 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">
            LL
          </span>
          LoadLens
        </div>
        {children}
      </main>
    </div>
  );
}
