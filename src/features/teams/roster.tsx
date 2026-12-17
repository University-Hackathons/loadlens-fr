"use client";

import { useState } from "react";
import { Search, UserMinus, Users, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/i18n/locale";
import type { Member } from "./schema";

export function Roster({
  members,
  remove,
  refresh,
  loading,
}: {
  members: Member[];
  remove: (member: Member) => void;
  refresh: () => void;
  loading: boolean;
}) {
  const { locale, copy } = useLocale();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");
  const shown = members.filter(
    (m) =>
      (status === "all" || m.status === status) &&
      m.display_name
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  );
  const format = new Intl.DateTimeFormat(locale + "-LK", {
    dateStyle: "medium",
    timeZone: "Asia/Colombo",
  });
  return (
    <Card as="section">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-primary" />
            {copy.roster}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={loading}
            aria-label={copy.refreshTeams}
            onClick={refresh}
          >
            <RefreshCw className={loading ? "animate-spin" : ""} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              type="search"
              placeholder={copy.searchRoster}
              aria-label={copy.searchRoster}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            aria-label={copy.filterRoster}
            className="h-control rounded-lg border border-input bg-card px-3"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {(["active", "removed", "left", "all"] as const).map((key) => (
              <option key={key} value={key}>
                {copy[key]}
              </option>
            ))}
          </select>
        </div>
        {shown.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">
            {members.length ? copy.noResults : copy.noAthletes}
          </p>
        ) : (
          <table className="block w-full text-left text-sm md:table">
            <caption className="sr-only">{copy.roster}</caption>
            <thead className="max-md:sr-only">
              <tr className="border-b text-muted-foreground">
                {[
                  copy.athlete,
                  copy.membership,
                  copy.changed,
                  copy.removeAthlete,
                ].map((text, i) => (
                  <th key={text} scope="col" className="py-3 pr-3 font-medium">
                    <span className={i === 3 ? "sr-only" : ""}>{text}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="block divide-y md:table-row-group">
              {shown.map((m) => (
                <tr
                  key={m.athlete_id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 py-3 md:table-row"
                >
                  <td className="font-medium wrap-anywhere md:py-4 md:pr-3">
                    {m.display_name}
                  </td>
                  <td className="col-start-1">
                    <span className="inline-block rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">
                      {copy[m.status]}
                    </span>
                  </td>
                  <td className="col-start-1 text-muted-foreground">
                    <span className="md:hidden">{copy.changed} · </span>
                    {format.format(new Date(m.updated_at))}
                  </td>
                  <td className="col-start-2 row-span-3 row-start-1 text-right">
                    {m.status === "active" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={copy.removeAthlete + " " + m.display_name}
                        className="text-destructive"
                        onClick={() => remove(m)}
                      >
                        <UserMinus />
                        <span className="max-lg:sr-only">
                          {copy.removeAthlete}
                        </span>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
