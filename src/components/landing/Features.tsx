import type { Messages } from "@/i18n/en";
import type { LucideIcon } from "lucide-react";
import {
  BellRing,
  ClipboardList,
  ChartLine,
  Smile,
  HeartPulse,
  ShieldCheck,
  PersonStanding,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export const Features = ({ copy }: { copy: Messages }) => {
  const features = [
    {
      title: copy.athlete,
      description: copy.athleteDescription,
      icon: PersonStanding,
    },
    {
      title: copy.coach,
      description: copy.coachDescription,
      icon: Users,
    },
    {
      title: copy.recovery,
      description: copy.recoveryDescription,
      icon: HeartPulse,
    },
    {
      title: copy.admin,
      description: copy.adminDescription,
      icon: ShieldCheck,
    },
    {
      title: copy.wellness,
      description: copy.wellnessDescription,
      icon: Smile,
    },
    {
      title: copy.sessions,
      description: copy.sessionDescription,
      icon: ClipboardList,
    },
    {
      title: copy.trends,
      description: copy.trendsDescription,
      icon: ChartLine,
    },
    {
      title: copy.reminders,
      description: copy.remindersDescription,
      icon: BellRing,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-container-max px-margin-mobile pt-2 md:px-margin-desktop">
      <div className="mb-16 text-center">
        <h2 className="font-headline-lg mb-4 text-headline-lg text-foreground md:text-display-lg">
          {copy.featuresTitle}
        </h2>
        <p className="font-body-lg mx-auto max-w-2xl text-body-lg text-muted-foreground">
          {copy.featuresDescription}
        </p>
      </div>

      <Card className="relative z-10 grid grid-cols-1 gap-0 overflow-hidden bg-background py-0 soft-bloom min-[450px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {features.map((feature, index) => (
          <Feature key={feature.title} {...feature} index={index} />
        ))}
      </Card>
    </div>
  );
};

function Feature({
  title,
  description,
  icon: Icon,
  index,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  index: number;
}) {
  return (
    <div
      className={cn(
        "group/feature relative flex flex-col border-border py-5 lg:border-r",
        (index === 0 || index === 4) && "border-border lg:border-l",
        index < 4 && "border-border lg:border-b",
      )}
    >
      <div className="pointer-events-none absolute inset-0 h-full w-full bg-muted opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      <h3 className="font-title-lg relative z-10 mb-2 min-w-0 px-5 text-title-lg text-foreground sm:px-10">
        <span className="absolute inset-y-0 left-0 h-6 w-1 origin-center rounded-tr-full rounded-br-full bg-muted transition-all duration-200 group-hover/feature:h-8 group-hover/feature:bg-primary" />
        <span className="flex items-center gap-3 transition duration-200 group-hover/feature:translate-x-2">
          <Icon aria-hidden="true" className="size-6 shrink-0" />
          <span className="min-w-0 break-words">{title}</span>
        </span>
      </h3>
      <p className="font-body-md relative z-10 max-w-xs px-5 text-body-md text-muted-foreground sm:px-10">
        {description}
      </p>
    </div>
  );
}
