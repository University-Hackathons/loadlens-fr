"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";
import { adminCopy } from "./copy";

const limit = 20;
export type Page<T> = { items: T[]; total: number };
export type Filters = {
  search: string;
  status: string;
  offset: number;
  limit: number;
};
type Column<T> = { heading: string; render: (row: T) => ReactNode };

export function AdminTable<T extends { id: string }>({
  accountId,
  section,
  caption,
  load,
  columns,
  statuses,
  filterLabel,
  search = true,
}: {
  accountId: string;
  section: string;
  caption: string;
  load: (filters: Filters) => Promise<Page<T>>;
  columns: Column<T>[];
  statuses?: { value: string; label: string }[];
  filterLabel?: string;
  search?: boolean;
}) {
  const { locale, copy } = useLocale();
  const t = adminCopy(locale);
  const [term, setTerm] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    offset: 0,
    limit,
  });
  const result = useQuery({
    queryKey: ["admin", accountId, section, filters],
    queryFn: () => load(filters),
    gcTime: 0,
  });
  const number = new Intl.NumberFormat(locale + "-LK");
  const total = result.data?.total;
  const offset = filters.offset;
  return (
    <Card>
      <CardContent className="space-y-4">
        {(search || statuses) && (
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setFilters({ ...filters, search: term.trim(), offset: 0 });
            }}
          >
            {search && (
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="admin-search">{t("search")}</Label>
                <Input
                  id="admin-search"
                  type="search"
                  maxLength={100}
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                />
              </div>
            )}
            {statuses && (
              <div className="max-w-full space-y-1">
                <Label htmlFor="admin-filter">
                  {filterLabel ?? t("status")}
                </Label>
                <select
                  id="admin-filter"
                  className="min-h-11 max-w-full rounded-lg border bg-background px-2"
                  value={filters.status}
                  onChange={(event) =>
                    setFilters({
                      ...filters,
                      status: event.target.value,
                      offset: 0,
                    })
                  }
                >
                  <option value="">{t("all")}</option>
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {search && (
              <Button type="submit" variant="outline">
                {t("search")}
              </Button>
            )}
          </form>
        )}
        {result.isPending && <p role="status">{copy.loading}</p>}
        {result.isError && (
          <div className="space-y-2">
            <p role="alert">{t("loadError")}</p>
            <Button onClick={() => void result.refetch()} variant="outline">
              {copy.retryTeams}
            </Button>
          </div>
        )}
        {result.data && !result.data.items.length && (
          <p role="status">{t("noRows")}</p>
        )}
        {!!result.data?.items.length && (
          <div
            className="max-w-full overflow-x-auto"
            role="region"
            aria-label={caption}
            tabIndex={0}
          >
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{caption}</caption>
              <thead className="border-b">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      scope="col"
                      key={index}
                      className="px-2 py-3 font-semibold"
                    >
                      {column.heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.data.items.map((row) => (
                  <tr key={row.id} className="align-top">
                    {columns.map((column, index) => (
                      <td key={index} className="px-2 py-3 wrap-anywhere">
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total !== undefined && (total > limit || offset > 0) && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              disabled={offset === 0}
              onClick={() =>
                setFilters({ ...filters, offset: Math.max(0, offset - limit) })
              }
            >
              {t("previous")}
            </Button>
            <span aria-live="polite" className="text-sm text-muted-foreground">
              {number.format(Math.min(total, offset + 1))}–
              {number.format(Math.min(total, offset + limit))} /{" "}
              {number.format(total)}
            </span>
            <Button
              variant="outline"
              disabled={offset + limit >= total}
              onClick={() => setFilters({ ...filters, offset: offset + limit })}
            >
              {t("next")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
