import type { Messages } from "@/i18n/en";
import {
  HeartPulse,
  ThermometerSun,
  ClipboardCheck,
  NotebookPen,
} from "lucide-react";

import { Card } from "@/components/ui/card";

export function TrainingFlow({ copy }: { copy: Messages }) {
  const steps = [
    {
      title: copy.checkIn,
      description: copy.flowCheckIn,
      icon: ClipboardCheck,
    },
    {
      title: copy.checkHeat,
      description: copy.flowHeat,
      icon: ThermometerSun,
    },
    {
      title: copy.logSession,
      description: copy.flowLog,
      icon: NotebookPen,
    },
    {
      title: copy.reviewRecovery,
      description: copy.flowReview,
      icon: HeartPulse,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-container-max px-margin-mobile py-stack-lg md:px-margin-desktop">
      <div className="mb-8 max-w-2xl">
        <h2 className="font-headline-lg mb-stack-md text-headline-lg font-bold text-foreground md:text-display-lg">
          {copy.howItWorks}
        </h2>
        <p className="font-body-lg text-body-lg text-muted-foreground">
          {copy.flowDescription}
        </p>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title}>
            <Card
              as="article"
              className="h-full gap-0 bg-background p-6 soft-bloom"
            >
              <div className="flex items-center justify-between text-foreground">
                <Icon aria-hidden="true" className="size-6" />
                <span
                  className="text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="font-title-lg mt-5 text-title-lg text-foreground">
                {title}
              </h3>
              <p className="font-body-md mt-2 text-body-md text-muted-foreground">
                {description}
              </p>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
