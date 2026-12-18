"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { injuryCopy } from "./copy";
import { bodyAreas, type BodyArea, type ReportDraft } from "./model";
import { createReport } from "./actions";
import { reportInput } from "./schema";

const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2";

export function PainReportForm({
  today,
  retentionDays,
  saved,
}: {
  today: string;
  retentionDays?: number | null;
  saved: () => void;
}) {
  const { locale, copy } = useLocale();
  const text = injuryCopy(locale);
  const initial: ReportDraft = {
    bodyArea: "",
    severity: null,
    onset: today,
    description: "",
    consent: false,
  };
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<"invalid" | "error" | "changed">();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(false);
  const lock = useRef(false);
  function set<K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setNotice(false);
    setError(undefined);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const input = reportInput.safeParse(draft);
    if (!input.success || draft.onset > today) {
      setError("invalid");
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(undefined);
    setNotice(false);
    try {
      const result = await createReport(input.data);
      if (result.error) {
        setError(result.error);
        return;
      }
      setDraft(initial);
      setNotice(true);
      saved();
    } catch {
      setError("error");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle>
          <h2>{text("report")}</h2>
        </CardTitle>
        <p className="text-sm text-muted-foreground">{text("introduction")}</p>
      </CardHeader>
      <CardContent>
        {notice && (
          <p
            role="status"
            className="mb-3 rounded-lg bg-accent p-3 font-medium"
          >
            {text("saved")}
          </p>
        )}
        <form onSubmit={submit} noValidate className="space-y-4">
          <fieldset disabled={busy} className="min-w-0 space-y-4">
            <div className="space-y-1">
              <Label htmlFor="pain-area">{text("area")}</Label>
              <select
                id="pain-area"
                className={selectClass}
                required
                value={draft.bodyArea}
                onChange={(event) =>
                  set("bodyArea", event.target.value as BodyArea | "")
                }
              >
                <option value="">{text("chooseArea")}</option>
                {bodyAreas.map((area) => (
                  <option key={area} value={area}>
                    {text(area)}
                  </option>
                ))}
              </select>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                {text("severity")}
              </legend>
              <div className="grid grid-cols-6 gap-1 sm:grid-cols-11">
                {Array.from({ length: 11 }, (_, value) => (
                  <label key={value} className="min-w-0 cursor-pointer">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="pain-severity"
                      value={value}
                      checked={draft.severity === value}
                      onChange={() => set("severity", value)}
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-lg border text-sm font-medium peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                      {value}
                    </span>
                  </label>
                ))}
              </div>
              <div className="flex items-start justify-between gap-2 text-xs text-muted-foreground">
                <span>0 · {text("low")}</span>
                <span className="text-right">10 · {text("high")}</span>
              </div>
            </fieldset>
            <div className="space-y-1">
              <Label htmlFor="pain-onset">{text("onset")}</Label>
              <Input
                id="pain-onset"
                type="date"
                max={today}
                value={draft.onset}
                onChange={(event) => set("onset", event.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pain-description">{text("description")}</Label>
              <p
                id="pain-description-help"
                className="text-xs text-muted-foreground"
              >
                {text("descriptionHelp")}
              </p>
              <textarea
                id="pain-description"
                aria-describedby="pain-description-help"
                rows={3}
                maxLength={1000}
                value={draft.description}
                onChange={(event) => set("description", event.target.value)}
                className="w-full rounded-lg border border-input bg-card p-3 text-base"
              />
            </div>
            <div className="space-y-2 rounded-lg border p-3">
              <h3 className="text-sm font-medium">
                {text("visibility")} · {text("private")}
              </h3>
              <p className="text-sm text-muted-foreground">{text("privacy")}</p>
              <p className="text-sm text-muted-foreground">
                {text("shareLater")}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {text("readyPrivacy")}
            </p>
            {retentionDays && (
              <p className="text-sm text-muted-foreground">
                {text("retainedFor").replace("{days}", String(retentionDays))}
              </p>
            )}
            <label className="flex min-h-11 cursor-pointer items-start gap-2 rounded-md border p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-primary"
                checked={draft.consent}
                onChange={(event) => set("consent", event.target.checked)}
              />
              {text("consent")}
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {text(error)}
            </p>
          )}
          <Button className="min-h-12 w-full" type="submit" disabled={busy}>
            {busy ? copy.loading : text("submit")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
