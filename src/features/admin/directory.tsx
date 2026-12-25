"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { listInstitutions, listTeams, getOverview } from "./actions";
import { CommandDialog } from "./dialog";
import { AdminTable } from "./table";
import { adminCopy } from "./copy";
import {
  optionalCapacity,
  type Team,
  type Institution,
  type Limits,
} from "./model";

export function Institutions({ accountId }: { accountId: string }) {
  const { locale } = useLocale();
  const t = adminCopy(locale);
  const [selection, setSelection] = useState<{
    kind: "create" | "edit" | "archive";
    row?: Institution;
  }>();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  function open(kind: "create" | "edit" | "archive", row?: Institution) {
    setSaved(false);
    setName(row?.name ?? "");
    setSelection({ kind, row });
  }
  return (
    <>
      <Button className="w-fit" onClick={() => open("create")}>
        {t("create")}
      </Button>
      {saved && <p role="status">{t("saved")}</p>}
      <AdminTable<Institution>
        accountId={accountId}
        section="institutions"
        caption={t("institutions")}
        load={listInstitutions}
        statuses={["active", "archived"].map((value) => ({
          value,
          label: t(value === "active" ? "active" : "archived"),
        }))}
        columns={[
          { heading: t("name"), render: (row) => <strong>{row.name}</strong> },
          {
            heading: t("status"),
            render: (row) => t(row.archived ? "archived" : "active"),
          },
          {
            heading: t("actions"),
            render: (row) =>
              !row.archived && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open("edit", row)}
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open("archive", row)}
                  >
                    {t("archive")}
                  </Button>
                </div>
              ),
          },
        ]}
      />
      {selection && (
        <CommandDialog
          accountId={accountId}
          title={t(selection.kind)}
          subject={selection.row?.name}
          onClose={() => setSelection(undefined)}
          onSaved={() => setSaved(true)}
          build={() =>
            selection.kind === "create"
              ? { action: "create_institution", name }
              : selection.kind === "edit"
                ? {
                    action: "rename_institution",
                    target: selection.row!.id,
                    name,
                  }
                : { action: "archive_institution", target: selection.row!.id }
          }
        >
          {selection.kind !== "archive" && (
            <div className="space-y-1">
              <Label htmlFor="institution-name">{t("name")}</Label>
              <Input
                id="institution-name"
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}
        </CommandDialog>
      )}
    </>
  );
}

function InstitutionPicker({
  accountId,
  initial,
  onChange,
}: {
  accountId: string;
  initial: { id: string; name: string } | null;
  onChange: (id: string | null) => void;
}) {
  const { locale, copy } = useLocale();
  const t = adminCopy(locale);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(initial);
  const [offset, setOffset] = useState(0);
  const limit = 20;
  const query = useQuery({
    queryKey: ["admin", accountId, "institution-picker", search, offset],
    queryFn: () =>
      listInstitutions({ search, status: "active", offset, limit }),
  });
  return (
    <div className="space-y-2">
      <Label htmlFor="institution-search">{t("institution")}</Label>
      <Input
        id="institution-search"
        type="search"
        maxLength={100}
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setOffset(0);
        }}
      />
      <p className="text-sm" role="status">
        {t("selectedInstitution")} · {selected?.name ?? t("unassigned")}
      </p>
      <Button
        variant="outline"
        size="sm"
        type="button"
        onClick={() => {
          setSelected(null);
          onChange(null);
        }}
      >
        {t("unassign")}
      </Button>
      {query.isPending && <p role="status">{copy.loading}</p>}
      {query.isError && <p role="alert">{t("loadError")}</p>}
      {query.data?.items.length === 0 && <p>{t("noRows")}</p>}
      <ul className="max-h-40 overflow-y-auto">
        {query.data?.items.map((row) => (
          <li key={row.id}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={selected?.id === row.id}
              onClick={() => {
                setSelected(row);
                onChange(row.id);
              }}
            >
              {row.name}
            </Button>
          </li>
        ))}
      </ul>
      {!!query.data && (offset > 0 || query.data.total > limit) && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset(offset - limit)}
          >
            {t("previous")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={offset + limit >= query.data.total}
            onClick={() => setOffset(offset + limit)}
          >
            {t("next")}
          </Button>
        </div>
      )}
    </div>
  );
}

export function Teams({ accountId }: { accountId: string }) {
  const { locale } = useLocale();
  const t = adminCopy(locale);
  const [selection, setSelection] = useState<{
    kind: "assign" | "limit" | "archive";
    row: Team;
  }>();
  const [institutionId, setInstitution] = useState<string | null>(null);
  const [capacity, setCapacity] = useState("");
  const [saved, setSaved] = useState(false);
  const number = new Intl.NumberFormat(locale + "-LK");
  function open(kind: "assign" | "limit" | "archive", row: Team) {
    setSaved(false);
    setInstitution(row.institution_id);
    setCapacity(String(row.athlete_limit));
    setSelection({ kind, row });
  }
  return (
    <>
      {saved && <p role="status">{t("saved")}</p>}
      <AdminTable<Team>
        accountId={accountId}
        section="teams"
        caption={t("teams")}
        load={listTeams}
        statuses={["active", "archived"].map((value) => ({
          value,
          label: t(value === "active" ? "active" : "archived"),
        }))}
        columns={[
          { heading: t("name"), render: (row) => <strong>{row.name}</strong> },
          { heading: t("owner"), render: (row) => row.owner_name },
          {
            heading: t("institution"),
            render: (row) => row.institution_name ?? t("unassigned"),
          },
          {
            heading: t("members"),
            render: (row) =>
              `${number.format(row.members)} / ${number.format(row.athlete_limit)}`,
          },
          {
            heading: t("status"),
            render: (row) => t(row.archived_at ? "archived" : "active"),
          },
          {
            heading: t("actions"),
            render: (row) =>
              !row.archived_at && (
                <div className="flex min-w-28 flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open("assign", row)}
                  >
                    {t("assign")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open("limit", row)}
                  >
                    {t("limit")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open("archive", row)}
                  >
                    {t("archive")}
                  </Button>
                </div>
              ),
          },
        ]}
      />
      {selection && (
        <CommandDialog
          accountId={accountId}
          title={t(selection.kind)}
          subject={selection.row.name}
          onClose={() => setSelection(undefined)}
          onSaved={() => setSaved(true)}
          help={selection.kind === "archive" ? t("archiveTeamHelp") : undefined}
          build={() =>
            selection.kind === "assign"
              ? {
                  action: "assign",
                  target: selection.row.id,
                  institution_id: institutionId,
                }
              : selection.kind === "limit"
                ? {
                    action: "team_limit",
                    target: selection.row.id,
                    athlete_limit: Number(capacity),
                  }
                : { action: "archive_team", target: selection.row.id }
          }
        >
          {selection.kind === "assign" && (
            <InstitutionPicker
              accountId={accountId}
              initial={
                selection.row.institution_id && selection.row.institution_name
                  ? {
                      id: selection.row.institution_id,
                      name: selection.row.institution_name,
                    }
                  : null
              }
              onChange={setInstitution}
            />
          )}
          {selection.kind === "limit" && (
            <div className="space-y-1">
              <Label htmlFor="team-athlete-limit">{t("limit")}</Label>
              <Input
                id="team-athlete-limit"
                type="number"
                required
                min={Math.max(1, selection.row.members)}
                max={10000000}
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
              />
            </div>
          )}
        </CommandDialog>
      )}
    </>
  );
}

function LimitForm({
  accountId,
  initial,
}: {
  accountId: string;
  initial: Limits;
}) {
  const { locale, copy } = useLocale();
  const t = adminCopy(locale);
  const [accountCap, setAccountCap] = useState(
    initial.accounts === null ? "" : String(initial.accounts),
  );
  const [teamCap, setTeamCap] = useState(
    initial.teams_per_coach === null ? "" : String(initial.teams_per_coach),
  );
  const [open, setOpen] = useState(false);
  const number = new Intl.NumberFormat(locale + "-LK");
  const format = (value: number | null) =>
    value === null ? t("uncapped") : number.format(value);
  return (
    <Card>
      <CardContent className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt>{t("teamsPerCoach")}</dt>
            <dd className="font-semibold">{format(initial.teams_per_coach)}</dd>
          </div>
          <div>
            <dt>{t("accountCap")}</dt>
            <dd className="font-semibold">{format(initial.accounts)}</dd>
          </div>
        </dl>
        <Button variant="outline" onClick={() => setOpen(true)}>
          {t("editLimits")}
        </Button>
        {open && (
          <CommandDialog
            accountId={accountId}
            title={t("editLimits")}
            help={t("capacityHelp")}
            onClose={() => setOpen(false)}
            build={() => ({
              action: "limits",
              accounts: optionalCapacity(accountCap),
              teams_per_coach: optionalCapacity(teamCap),
            })}
          >
            <div className="space-y-1">
              <Label htmlFor="coach-cap">{t("teamsPerCoach")}</Label>
              <Input
                id="coach-cap"
                type="number"
                min={1}
                max={10000000}
                value={teamCap}
                onChange={(event) => setTeamCap(event.target.value)}
                placeholder={t("uncapped")}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="account-cap">
                {t("accountCap")} · {copy.optional}
              </Label>
              <Input
                id="account-cap"
                type="number"
                min={1}
                max={10000000}
                value={accountCap}
                onChange={(event) => setAccountCap(event.target.value)}
                placeholder={t("uncapped")}
              />
            </div>
          </CommandDialog>
        )}
      </CardContent>
    </Card>
  );
}

export function PlatformLimits({ accountId }: { accountId: string }) {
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
      <div>
        <p role="alert">{t("loadError")}</p>
        <Button onClick={() => void query.refetch()}>{copy.retryTeams}</Button>
      </div>
    );
  return (
    <LimitForm
      key={JSON.stringify([query.data.accounts, query.data.teams_per_coach])}
      accountId={accountId}
      initial={query.data}
    />
  );
}
