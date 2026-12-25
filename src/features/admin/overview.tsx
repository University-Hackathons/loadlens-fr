"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";
import { adminCopy } from "./copy";
import { getOverview } from "./actions";

export function AdminOverview({ accountId }: { accountId: string }) {
  const { locale, copy } = useLocale();
  const t = adminCopy(locale);
  const query = useQuery({
    queryKey: ["admin", accountId, "overview"],
    queryFn: getOverview,
    gcTime: 0,
  });
  if (query.isPending) return <p role="status">{copy.loading}</p>;
  if (query.isError)
    return (
      <Card>
        <CardContent className="space-y-2">
          <p role="alert">{t("loadError")}</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            {copy.retryTeams}
          </Button>
        </CardContent>
      </Card>
    );
  const format = new Intl.NumberFormat(locale + "-LK");
  const summaries = [
    { label: "accounts", value: query.data.users, href: "/admin/users" },
    {
      label: "activeAccounts",
      value: query.data.active_accounts,
      href: "/admin/users",
    },
    {
      label: "pendingCoaches",
      value: query.data.pending_coaches,
      href: "/admin/coaches",
    },
    { label: "activeTeams", value: query.data.teams, href: "/admin/teams" },
    {
      label: "deletionRequests",
      value: query.data.deletion_requests,
      href: "/admin/privacy",
    },
    { label: "sessionsWeek", value: query.data.sessions_7d },
    { label: "loggingWeek", value: query.data.logging_athletes_7d },
  ] as const;
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {summaries.map((summary) => (
        <Card key={summary.label}>
          <CardContent>
            <dt className="text-sm wrap-anywhere text-muted-foreground">
              {"href" in summary ? (
                <Link
                  className="underline-offset-4 hover:underline"
                  href={summary.href}
                >
                  {t(summary.label)}
                </Link>
              ) : (
                t(summary.label)
              )}
            </dt>
            <dd className="mt-2 text-xl font-semibold tabular-nums">
              {format.format(summary.value)}
            </dd>
          </CardContent>
        </Card>
      ))}
    </dl>
  );
}
