"use client";

import { useLocale } from "@/i18n/locale";
import { listAudit } from "./actions";
import { AccountTable } from "./accounts";
import { adminCopy } from "./copy";
import { Institutions, PlatformLimits, Teams } from "./directory";
import { AdminOverview } from "./overview";
import { AdminTable } from "./table";
import type { Audit, Section } from "./model";

const eventNames = {
  operator_admin: "grantAdmin",
  operator_coach: "approve",
  operator_guardian: "confirmGuardian",
  operator_disable: "disable",
  approve: "approve",
  reject: "reject",
  suspend: "disable",
  reactivate: "restore",
  guardian: "confirmGuardian",
  review_deletion: "reviewDeletion",
  limits: "editLimits",
  create_institution: "create",
  rename_institution: "edit",
  archive_institution: "archive",
  archive_team: "archive",
  team_limit: "limit",
  assign: "assign",
} as const;

function AuditTable({ accountId }: { accountId: string }) {
  const { locale } = useLocale();
  const t = adminCopy(locale);
  const time = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
  return (
    <AdminTable<Audit>
      accountId={accountId}
      section="audit"
      caption={t("audit")}
      load={listAudit}
      filterLabel={t("event")}
      statuses={Object.entries(eventNames).map(([value, key]) => ({
        value,
        label: t(key),
      }))}
      columns={[
        {
          heading: t("date"),
          render: (row) => (
            <time dateTime={row.recorded_at}>
              {time.format(new Date(row.recorded_at))}
            </time>
          ),
        },
        {
          heading: t("event"),
          render: (row) =>
            Object.hasOwn(eventNames, row.action)
              ? t(eventNames[row.action as keyof typeof eventNames])
              : t("otherEvent"),
        },
        {
          heading: t("actor"),
          render: (row) => (
            <span className="font-mono text-xs">
              {row.actor_id ?? t("operator")}
            </span>
          ),
        },
        {
          heading: t("target"),
          render: (row) => (
            <span className="font-mono text-xs">{row.target_id ?? "—"}</span>
          ),
        },
      ]}
    />
  );
}

export function AdminWorkspace({
  accountId,
  section,
}: {
  accountId: string;
  section: Section;
}) {
  const { locale } = useLocale();
  const t = adminCopy(locale);
  return (
    <section
      className="mx-auto w-full max-w-7xl min-w-0 space-y-4"
      aria-labelledby="admin-heading"
    >
      <h1 className="page-title" id="admin-heading">
        {t(section)}
      </h1>
      {section === "overview" && <AdminOverview accountId={accountId} />}
      {(section === "users" ||
        section === "coaches" ||
        section === "privacy") && (
        <AccountTable key={section} accountId={accountId} section={section} />
      )}
      {section === "institutions" && <Institutions accountId={accountId} />}
      {section === "teams" && <Teams accountId={accountId} />}
      {section === "limits" && <PlatformLimits accountId={accountId} />}
      {section === "audit" && <AuditTable accountId={accountId} />}
    </section>
  );
}
