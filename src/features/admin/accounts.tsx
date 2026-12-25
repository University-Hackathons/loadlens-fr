"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/locale";
import { AdminTable } from "./table";
import { adminCopy } from "./copy";
import { CommandDialog } from "./dialog";
import { listAccounts } from "./actions";
import { accountStates, type Account } from "./model";

type AccountAction =
  | "approve"
  | "reject"
  | "suspend"
  | "reactivate"
  | "review_deletion"
  | "guardian";
const labels = {
  approve: "approve",
  reject: "reject",
  suspend: "disable",
  reactivate: "restore",
  review_deletion: "reviewDeletion",
  guardian: "confirmGuardian",
} as const;

export function AccountTable({
  accountId,
  section,
}: {
  accountId: string;
  section: "users" | "coaches" | "privacy";
}) {
  const { locale, copy } = useLocale();
  const t = adminCopy(locale);
  const [selection, setSelection] = useState<{
    row: Account;
    action: AccountAction;
  }>();
  const [saved, setSaved] = useState(false);
  const [evidence, setEvidence] = useState("");
  const date = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
  const time = (value: string | null) =>
    value ? date.format(new Date(value)) : "—";
  const privacy = section === "privacy";
  function actions(row: Account): AccountAction[] {
    if (privacy)
      return row.deletion_requested_at && !row.reviewed_at
        ? ["review_deletion"]
        : [];
    if (row.role === "admin" || row.deletion_requested_at) return [];
    if (row.status === "pending_coach") return ["approve", "reject"];
    if (section === "coaches") return [];
    if (row.status === "pending_guardian") return ["guardian"];
    if (row.status === "active") return ["suspend"];
    return row.status === "disabled" ? ["reactivate"] : [];
  }
  return (
    <>
      {privacy && (
        <p className="text-sm text-muted-foreground">{t("privacyHelp")}</p>
      )}
      {saved && <p role="status">{t("saved")}</p>}
      <AdminTable<Account>
        accountId={accountId}
        section={section}
        caption={t(section)}
        load={(filters) => listAccounts(section, filters)}
        statuses={
          privacy
            ? ["pending", "reviewed"].map((value) => ({
                value,
                label: t(value === "pending" ? "pending" : "reviewed"),
              }))
            : section === "users"
              ? accountStates.map((value) => ({ value, label: t(value) }))
              : undefined
        }
        columns={[
          {
            heading: t("name"),
            render: (row) => (
              <div>
                <span className="font-medium">{row.display_name}</span>
                <small className="block font-mono text-muted-foreground">
                  {row.id}
                </small>
              </div>
            ),
          },
          { heading: t("role"), render: (row) => copy[row.role] },
          {
            heading: t("status"),
            render: (row) =>
              row.deletion_requested_at
                ? t(row.reviewed_at ? "reviewed" : "pendingDeletion")
                : t(row.status),
          },
          ...(section === "users"
            ? [
                {
                  heading: t("consentKinds"),
                  render: (row: Account) =>
                    row.consents.map((kind) => t(kind)).join(" · ") || "—",
                },
              ]
            : []),
          ...(privacy
            ? [
                {
                  heading: t("requested"),
                  render: (row: Account) => time(row.deletion_requested_at),
                },
                {
                  heading: t("reviewed"),
                  render: (row: Account) => time(row.reviewed_at),
                },
              ]
            : []),
          {
            heading: t("actions"),
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                {actions(row).map((action) => (
                  <Button
                    key={action}
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSaved(false);
                      setEvidence("");
                      setSelection({ row, action });
                    }}
                  >
                    {t(labels[action])}
                  </Button>
                ))}
              </div>
            ),
          },
        ]}
      />
      {selection && (
        <CommandDialog
          accountId={accountId}
          title={t(labels[selection.action])}
          subject={selection.row.display_name + " · " + selection.row.id}
          help={
            selection.action === "reject"
              ? t("rejectHelp")
              : selection.action === "review_deletion"
                ? t("privacyHelp")
                : undefined
          }
          build={() =>
            selection.action === "guardian"
              ? {
                  action: "guardian",
                  target: selection.row.id,
                  evidence: evidence.trim(),
                }
              : { action: selection.action, target: selection.row.id }
          }
          onClose={() => setSelection(undefined)}
          onSaved={() => setSaved(true)}
        >
          {selection.action === "guardian" && (
            <div className="space-y-1">
              <Label htmlFor="guardian-evidence">{t("evidence")}</Label>
              <Input
                id="guardian-evidence"
                required
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                aria-describedby="evidence-help"
              />
              <p id="evidence-help" className="text-xs text-muted-foreground">
                {t("evidenceHelp")}
              </p>
            </div>
          )}
        </CommandDialog>
      )}
    </>
  );
}
