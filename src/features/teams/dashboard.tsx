"use client";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  UserRoundPlus,
  Users,
} from "lucide-react";
import { useLocale } from "@/i18n/locale";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { listTeams, loadTeam } from "./actions";
import { Editor, type EditorState } from "./editor";
import { Invite } from "./invite";
import { Roster } from "./roster";
import { clearCode, pendingCode } from "./incoming";
import type { Secret, Team } from "./schema";

export function TeamsDashboard({
  coach,
  userId,
  initialTeam,
}: {
  coach: boolean;
  userId: string;
  initialTeam?: string;
}) {
  const { copy, locale } = useLocale();
  const cache = useQueryClient();
  const root = ["teams", userId, coach] as const;
  const [selected, select] = useState<string | null>(initialTeam ?? null);
  const [edit, setEdit] = useState<EditorState>();
  const [inviting, invite] = useState(false);
  const [codes, setCodes] = useState<Record<string, Secret>>({});
  const [notice, setNotice] = useState("");
  const teams = useQuery({
    queryKey: [...root, "list"],
    queryFn: listTeams,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const current = teams.data?.find((t) => t.id === selected) ?? teams.data?.[0];
  const id = current?.id;
  const query = useQuery({
    queryKey: [...root, "team", id],
    enabled: !!id,
    queryFn: () => loadTeam(id!, coach),
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
  const data = query.data;
  const team = data?.info;
  useEffect(() => {
    if (coach) return;
    const value = pendingCode();
    if (value) queueMicrotask(() => setEdit({ kind: "joinTeam", value }));
  }, [coach]);
  function close() {
    if (edit?.kind === "joinTeam") clearCode();
    setEdit(undefined);
  }
  function done(next: string | null) {
    if (edit?.kind === "archiveTeam" || edit?.kind === "revokeInvite") {
      setCodes((old) => {
        const updated = { ...old };
        if (
          edit.kind === "archiveTeam" ||
          updated[edit.team.id]?.id === edit.invitation
        )
          delete updated[edit.team.id];
        return updated;
      });
    }
    setNotice(
      edit?.kind === "joinTeam"
        ? copy.teamJoined
        : edit?.kind === "leaveTeam"
          ? copy.teamLeft
          : copy.teamSaved,
    );
    close();
    select(next);
    if (!coach)
      void cache.invalidateQueries({ queryKey: ["athlete-dashboard", userId] });
    if (edit?.kind === "archiveTeam" || edit?.kind === "leaveTeam") {
      // Access ended. Refresh the list without requesting the former team's details.
      const queryKey = [...root, "list"];
      cache.setQueryData<Team[]>(queryKey, (old) =>
        old?.filter((item) => item.id !== edit.team.id),
      );
      void cache.invalidateQueries({ queryKey });
      return;
    }
    void cache.invalidateQueries({ queryKey: root });
  }
  const activeCount = data?.members.filter((m) => m.status === "active").length;
  const action = (
    <Button
      onClick={() =>
        setEdit(coach ? { kind: "createTeam" } : { kind: "joinTeam" })
      }
    >
      <Plus />
      {coach ? copy.createTeam : copy.joinTeam}
    </Button>
  );
  const retry = (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-2">
        <p role="alert">{copy.loadTeamsError}</p>
        <Button
          variant="outline"
          onClick={() => cache.invalidateQueries({ queryKey: root })}
        >
          {copy.retryTeams}
        </Button>
      </CardContent>
    </Card>
  );
  const loading = (
    <div role="status" className="space-y-4">
      <span className="sr-only">{copy.loading}</span>
      <Skeleton className="h-32" />
      <Skeleton className="h-52" />
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{coach ? copy.overview : copy.myTeams}</h1>
        {current && (
          <div className="flex max-w-full flex-wrap gap-2">
            <select
              aria-label={copy.chooseTeam}
              value={id}
              className="h-control max-w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm sm:max-w-72"
              onChange={(e) => {
                select(e.target.value);
                setNotice("");
              }}
            >
              {teams.data?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {t.sport}
                </option>
              ))}
            </select>
            {action}
          </div>
        )}
      </div>
      {notice && (
        <p role="status" className="text-sm font-medium text-primary">
          {notice}
        </p>
      )}
      {teams.isPending ? (
        loading
      ) : teams.isError ? (
        retry
      ) : !current ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <Users className="size-10 text-primary" />
            <h2 className="text-lg font-semibold">{copy.noTeams}</h2>
            <p className="max-w-md text-muted-foreground">
              {coach ? copy.coachStart : copy.athleteStart}
            </p>
            {action}
          </CardContent>
        </Card>
      ) : (
        <>
          {!coach && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {teams.data.map((t) => (
                <button
                  key={t.id}
                  aria-pressed={id === t.id}
                  className="min-w-0 rounded-xl border bg-card p-4 text-left shadow-panel transition-colors hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary/5"
                  onClick={() => {
                    select(t.id);
                    setNotice("");
                  }}
                >
                  <span className="block truncate font-semibold">{t.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {t.sport} · {t.institution}
                  </span>
                </button>
              ))}
            </div>
          )}
          {query.isError ? (
            retry
          ) : !data || !team ? (
            loading
          ) : (
            <>
              <Card as="section">
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 space-y-2 wrap-anywhere">
                      <CardTitle className="text-xl">{team.name}</CardTitle>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="size-4 shrink-0" />
                          {team.sport}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="size-4 shrink-0" />
                          {team.institution}
                        </span>
                        {coach && (
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="size-4" />
                            {activeCount} / {team.athlete_limit}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {coach ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEdit({ kind: "editTeam", team })}
                          >
                            <Pencil />
                            {copy.editTeam}
                          </Button>
                          <Button size="sm" onClick={() => invite(true)}>
                            <UserRoundPlus />
                            {copy.invite}
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive"
                          onClick={() => setEdit({ kind: "leaveTeam", team })}
                        >
                          <LogOut />
                          {copy.leaveTeam}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 wrap-anywhere">
                  {team.description && (
                    <p className="whitespace-pre-line">{team.description}</p>
                  )}
                  <p className="text-muted-foreground">
                    {copy.coach} ·{" "}
                    <span className="font-medium text-foreground">
                      {team.coach_name ?? copy.coachUnavailable}
                    </span>
                  </p>
                </CardContent>
              </Card>
              <Card as="section">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="size-5 text-primary" />
                      {copy.venues}
                    </CardTitle>
                    {coach && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEdit({ kind: "addVenue", team })}
                      >
                        <Plus />
                        {copy.addVenue}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {!data.venues.length ? (
                    <p className="text-muted-foreground">{copy.noVenues}</p>
                  ) : (
                    <ul className="divide-y">
                      {data.venues.map((v) => (
                        <li
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0 wrap-anywhere">
                            <strong>{v.name}</strong>
                            <p className="text-muted-foreground">
                              {v.latitude}, {v.longitude} · {v.timezone}
                            </p>
                          </div>
                          {coach && (
                            <div className="flex">
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={copy.editVenue + " " + v.name}
                                onClick={() =>
                                  setEdit({ kind: "editVenue", team, venue: v })
                                }
                              >
                                <Pencil />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={copy.removeVenue + " " + v.name}
                                className="text-destructive"
                                onClick={() =>
                                  setEdit({
                                    kind: "removeVenue",
                                    team,
                                    venue: v,
                                  })
                                }
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              {coach && (
                <Roster
                  key={team.id}
                  members={data.members}
                  loading={query.isFetching}
                  refresh={() => void query.refetch()}
                  remove={(member) =>
                    setEdit({ kind: "removeAthlete", team, member })
                  }
                />
              )}
              {coach && (
                <Card as="section">
                  <CardHeader>
                    <CardTitle>{copy.manageTeam}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    {data.invitations
                      .filter(
                        (i) =>
                          !i.revoked_at &&
                          Date.parse(i.expires_at) > query.dataUpdatedAt,
                      )
                      .map((i) => {
                        const expires = new Intl.DateTimeFormat(
                          locale + "-LK",
                          {
                            timeZone: "Asia/Colombo",
                            dateStyle: "medium",
                            timeStyle: "medium",
                          },
                        ).format(new Date(i.expires_at));
                        return (
                          <div
                            className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                            key={i.id}
                          >
                            <span>
                              {copy.joinCode} · {copy.expires} {expires}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setEdit({
                                  kind: "revokeInvite",
                                  team,
                                  invitation: i.id,
                                  expires,
                                })
                              }
                            >
                              {copy.revokeInvite}
                            </Button>
                          </div>
                        );
                      })}
                    <Button
                      size="sm"
                      className="justify-self-start text-destructive"
                      variant="outline"
                      onClick={() => setEdit({ kind: "archiveTeam", team })}
                    >
                      {copy.archiveTeam}
                    </Button>
                  </CardContent>
                </Card>
              )}
              {coach && inviting && (
                <Invite
                  key={team.id}
                  id={team.id}
                  active={data.invitations.some(
                    (i) =>
                      !i.revoked_at &&
                      Date.parse(i.expires_at) > query.dataUpdatedAt,
                  )}
                  secret={
                    data.invitations.some(
                      (i) =>
                        i.id === codes[team.id]?.id &&
                        (i.revoked_at ||
                          Date.parse(i.expires_at) <= query.dataUpdatedAt),
                    )
                      ? undefined
                      : codes[team.id]
                  }
                  close={() => invite(false)}
                  save={(s) => {
                    setCodes((old) => ({ ...old, [s.team_id]: s }));
                    void query.refetch();
                  }}
                />
              )}
            </>
          )}
        </>
      )}
      {edit && <Editor state={edit} done={done} close={close} />}
    </div>
  );
}
