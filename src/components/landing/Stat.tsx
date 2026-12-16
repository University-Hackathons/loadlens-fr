import type { Messages } from "@/i18n/en";
import {
  ThermometerSun,
  Languages,
  LayoutDashboard,
  Activity,
} from "lucide-react";

import { Card } from "@/components/ui/card";

export function Stat({ copy }: { copy: Messages }) {
  const highlights = [
    {
      title: copy.loadTitle,
      description: copy.loadDescription,
      icon: Activity,
    },
    {
      title: copy.rolesTitle,
      description: copy.rolesDescription,
      icon: LayoutDashboard,
    },
    {
      title: copy.languagesTitle,
      description: copy.languagesDescription,
      icon: Languages,
    },
    {
      title: copy.heatTitle,
      description: copy.heatDescription,
      icon: ThermometerSun,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-8 text-center">
        <h2 className="font-headline-lg text-headline-lg text-foreground">
          {copy.overviewTitle}
        </h2>
        <p className="font-body-lg mx-auto mt-3 max-w-2xl text-body-lg text-muted-foreground">
          {copy.overviewDescription}
        </p>
      </div>
      <div className="grid w-full grid-cols-1 gap-4 px-4 pt-0 pb-12 min-[450px]:grid-cols-2 sm:px-6 md:px-12 lg:grid-cols-4">
        {highlights.map(({ title, description, icon: Icon }) => (
          <Card
            key={title}
            as="article"
            className="relative flex flex-col gap-0 overflow-hidden bg-card p-5 soft-bloom"
          >
            <h3 className="font-title-lg relative z-10 flex items-center gap-3 text-title-lg text-foreground">
              <Icon aria-hidden="true" className="size-6 shrink-0" />
              <span className="min-w-0 break-words">{title}</span>
            </h3>
            <p className="relative z-10 mt-3 text-sm text-muted-foreground">
              {description}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
