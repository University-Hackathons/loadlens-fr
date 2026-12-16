"use client";

import type { Messages } from "@/i18n/en";

import { useRouter } from "next/navigation";
import {
  ThermometerSun,
  NotebookPen,
  ClipboardCheck,
  HeartPulse,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Hero = ({
  copy,
  authHref,
  registerHref,
}: {
  copy: Messages;
  authHref: string;
  registerHref: string;
}) => {
  const router = useRouter();
  const previewSteps = [
    { label: copy.checkIn, icon: ClipboardCheck },
    { label: copy.checkHeat, icon: ThermometerSun },
    { label: copy.logSession, icon: NotebookPen },
    { label: copy.reviewRecovery, icon: HeartPulse },
  ];

  return (
    <section className="mx-auto w-full max-w-container-max px-margin-mobile py-stack-lg pt-20 md:px-margin-desktop md:pt-24">
      <div className="grid grid-cols-1 items-center gap-stack-lg md:grid-cols-2">
        <div className="flex flex-col gap-stack-md">
          <h1 className="font-display-lg text-3xl break-words text-on-surface sm:text-4xl md:text-display-lg">
            {copy.heroTitle}
          </h1>
          <p className="font-body-lg max-w-lg text-body-lg text-on-surface-variant">
            {copy.heroDescription}
          </p>
          <div className="mt-stack-md flex flex-wrap gap-stack-md">
            <Button
              onClick={() => router.push(registerHref)}
              className="font-label-md h-auto w-full max-w-full min-w-0 rounded-full px-4 py-4 text-center text-label-md break-words whitespace-normal text-primary-foreground soft-bloom sm:w-auto sm:px-8"
            >
              {copy.getStarted}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push(authHref)}
              className="font-label-md h-auto w-full max-w-full min-w-0 rounded-full px-4 py-4 text-center text-label-md break-words whitespace-normal soft-bloom sm:w-auto sm:px-8"
            >
              {copy.login}
            </Button>
          </div>
        </div>

        <div className="relative hidden w-full items-center justify-center sm:mx-auto sm:flex sm:max-w-[380px] md:mx-0 md:max-w-full">
          <Card className="w-full max-w-md gap-0 rounded-3xl bg-card p-6 soft-bloom">
            <h2 className="font-title-lg text-title-lg text-foreground">
              {copy.heroPreviewTitle}
            </h2>
            <ol className="mt-5 space-y-3">
              {previewSteps.map(({ label, icon: Icon }, index) => (
                <li
                  key={label}
                  className="flex items-center gap-4 rounded-xl border border-border bg-background p-3"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 font-medium text-foreground">
                    {label}
                  </span>
                  <span
                    className="text-sm text-muted-foreground"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </section>
  );
};
