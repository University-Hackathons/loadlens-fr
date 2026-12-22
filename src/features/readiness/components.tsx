"use client";

import { TranslationReview } from "@/components/shared/translation-review";

import { useState } from "react";
import {
  CheckCircle2,
  CircleHelp,
  Info,
  OctagonAlert,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { useLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { readinessCopy } from "./copy";
import type {
  ReadinessAssessment,
  ReadinessCoverage,
  ReadinessIndicator,
  ReadinessStatus,
  RuleMaturity,
} from "./model";

const styles = {
  green: {
    icon: CheckCircle2,
    color: "border-success/40 bg-success/10 text-foreground",
    meaning: "greenMeaning",
  },
  amber: {
    icon: TriangleAlert,
    color:
      "border-amber-600/40 bg-amber-500/10 text-amber-950 dark:text-amber-200",
    meaning: "amberMeaning",
  },
  red: {
    icon: OctagonAlert,
    color: "border-destructive/40 bg-destructive/10 text-destructive",
    meaning: "redMeaning",
  },
  insufficient_data: {
    icon: CircleHelp,
    color: "border-border bg-muted text-foreground",
    meaning: "insufficientMeaning",
  },
} as const;

const maturityLabels = {
  demonstration: "demo",
  unvalidated: "unvalidated",
  unknown: "unknownValidation",
  reviewed: "reviewed",
  unavailable: "rulesUnavailable",
} as const;

export function ReadinessBadge({ status }: { status: ReadinessStatus }) {
  const text = readinessCopy(useLocale().locale);
  const { icon: Icon, color } = styles[status];
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold",
        color,
      )}
    >
      <Icon
        aria-hidden
        className={cn("size-4 shrink-0", status === "green" && "text-success")}
      />
      {text(status)}
    </span>
  );
}

export function RuleNotice({
  maturity,
  version,
}: {
  maturity: RuleMaturity;
  version?: string;
}) {
  const text = readinessCopy(useLocale().locale);
  return (
    <div className="rounded-lg border bg-muted/50 p-3 text-sm">
      <p className="font-semibold">{text(maturityLabels[maturity])}</p>
      <p className="text-muted-foreground">
        {text(maturity === "reviewed" ? "disclaimer" : "validationNoClearance")}
      </p>
      {version && (
        <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">
          {text("version")} · {version}
        </p>
      )}
    </div>
  );
}

export function DataCompleteness({
  items,
  missing = [],
}: {
  items: ReadinessCoverage[];
  missing?: string[];
}) {
  const { locale } = useLocale();
  const text = readinessCopy(locale);
  const number = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 1,
  });
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">{text("completeness")}</h3>
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">{text("unavailable")}</p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label} className="space-y-1">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span>{item.label}</span>
              <strong>
                {item.percent === null
                  ? text("unavailable")
                  : number.format(item.percent) + "%"}
              </strong>
            </div>
            {item.percent !== null && (
              <progress
                aria-label={item.label}
                max={100}
                value={item.percent}
                className="block h-2 w-full accent-primary"
              />
            )}
            {item.detail && (
              <p className="text-xs text-muted-foreground">{item.detail}</p>
            )}
          </li>
        ))}
      </ul>
      {missing.length > 0 && (
        <div className="rounded-lg border p-3 text-sm">
          <p className="font-medium">{text("missing")}</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {missing.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function TriggeredIndicators({
  indicators,
  status,
  guide = false,
}: {
  indicators: ReadinessIndicator[];
  status: ReadinessStatus;
  guide?: boolean;
}) {
  const { locale } = useLocale();
  const text = readinessCopy(locale);
  const format = new Intl.NumberFormat(locale + "-LK", {
    maximumFractionDigits: 2,
  });
  const [selected, setSelected] = useState<ReadinessIndicator>();
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">
        {text(guide ? "metricGuide" : "indicators")}
      </h3>
      {indicators.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {text(status === "green" ? "noFlags" : "missingFlags")}
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {indicators.map((indicator) => (
            <li
              key={indicator.id}
              className="flex items-start justify-between gap-2 p-3"
            >
              <div className="min-w-0 space-y-1 wrap-anywhere">
                <p className="font-medium">{indicator.title}</p>
                {indicator.description && (
                  <p className="text-sm text-muted-foreground">
                    {indicator.description}
                  </p>
                )}
                {indicator.valueLabel && (
                  <p className="text-sm font-medium">{indicator.valueLabel}</p>
                )}
                {indicator.value !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    {indicator.value === null
                      ? text("unavailable")
                      : format.format(indicator.value)}
                  </p>
                )}
                {indicator.ruleMaturity && (
                  <p className="text-xs font-medium">
                    {text(maturityLabels[indicator.ruleMaturity])}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                className="min-h-11 min-w-11 shrink-0 p-1"
                aria-label={text("explain") + " · " + indicator.title}
                onClick={() => setSelected(indicator)}
              >
                <Info aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <Dialog title={selected.title} onClose={() => setSelected(undefined)}>
          <div className="space-y-3 wrap-anywhere">
            {selected.description && <p>{selected.description}</p>}
            <p>{selected.detail ?? text("noExplanation")}</p>
            {selected.ruleMaturity && (
              <RuleNotice maturity={selected.ruleMaturity} />
            )}
          </div>
        </Dialog>
      )}
    </section>
  );
}

function Timestamp({ assessment }: { assessment: ReadinessAssessment }) {
  const { locale } = useLocale();
  const text = readinessCopy(locale);
  let label: string | undefined;
  if (assessment.assessedAt) {
    const zone = assessment.timezone ?? "Asia/Colombo";
    try {
      label =
        new Intl.DateTimeFormat(locale + "-LK", {
          timeZone: zone,
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(assessment.assessedAt)) +
        " (" +
        zone +
        ")";
    } catch {
      /* An invalid timestamp or timezone must not display a fabricated value. */
    }
  }
  return label ? (
    <p className="text-xs text-muted-foreground">
      {text("assessed")} ·{" "}
      <time dateTime={assessment.assessedAt!}>{label}</time>
    </p>
  ) : (
    <p className="text-xs text-muted-foreground">{text("timestampMissing")}</p>
  );
}

export function ReadinessSummary({
  assessment,
  compact = false,
  footer,
}: {
  assessment: ReadinessAssessment;
  compact?: boolean;
  footer?: React.ReactNode;
}) {
  const text = readinessCopy(useLocale().locale);
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("title")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <TranslationReview />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ReadinessBadge status={assessment.status} />
          <Timestamp assessment={assessment} />
        </div>
        <p className="text-sm">{text(styles[assessment.status].meaning)}</p>
        {assessment.explanation && (
          <p className="text-sm text-muted-foreground">
            {assessment.explanation}
          </p>
        )}
        {assessment.historical && (
          <p className="text-xs text-muted-foreground">
            {text("reconstructed")}
          </p>
        )}
        {assessment.contextNote && (
          <p className="text-xs text-muted-foreground">
            {assessment.contextNote}
          </p>
        )}
        <RuleNotice
          maturity={assessment.maturity}
          version={assessment.ruleVersion}
        />
        {!compact && (
          <>
            <TriggeredIndicators
              indicators={assessment.indicators}
              status={assessment.status}
            />
            <section className="space-y-2">
              <h3 className="font-semibold">{text("action")}</h3>
              {assessment.suggestions.length ? (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {assessment.suggestions.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {text("actionMissing")}
                </p>
              )}
            </section>
            {!!assessment.metrics?.length && (
              <TriggeredIndicators
                indicators={assessment.metrics}
                status={assessment.status}
                guide
              />
            )}
            <DataCompleteness
              items={assessment.completeness}
              missing={assessment.missingInputs}
            />
          </>
        )}
        <p className="text-xs text-muted-foreground">{text("disclaimer")}</p>
        {footer}
      </CardContent>
    </Card>
  );
}

export function ReadinessHistory({
  assessments,
}: {
  assessments: ReadinessAssessment[];
}) {
  const { locale } = useLocale();
  const text = readinessCopy(locale);
  const [selected, setSelected] = useState<ReadinessAssessment>();
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("history")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {assessments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{text("noHistory")}</p>
        ) : (
          <ul className="divide-y">
            {assessments.map((assessment) => (
              <li
                key={assessment.day}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <time className="font-medium" dateTime={assessment.day}>
                    {format.format(new Date(assessment.day + "T00:00:00Z"))}
                  </time>
                  <ReadinessBadge status={assessment.status} />
                </div>
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => setSelected(assessment)}
                >
                  {text("details")}
                  <span className="sr-only">
                    {" "}
                    · {format.format(new Date(assessment.day + "T00:00:00Z"))}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        {selected && (
          <Dialog
            title={format.format(new Date(selected.day + "T00:00:00Z"))}
            onClose={() => setSelected(undefined)}
          >
            <ReadinessSummary assessment={selected} />
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
