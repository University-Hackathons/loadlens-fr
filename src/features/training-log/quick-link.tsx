"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useLocale } from "@/i18n/locale";
import { trainingCopy } from "./copy";

export function QuickTrainingLink({ className }: { className?: string }) {
  const { locale } = useLocale();
  return (
    <Link
      href="/athlete/training#quick-log"
      className={buttonVariants({ className: "min-h-12 " + (className ?? "") })}
    >
      <Plus aria-hidden />
      {trainingCopy(locale).text("quickLog")}
    </Link>
  );
}
