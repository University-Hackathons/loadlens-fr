"use client";
import { useState, type FormEvent } from "react";
import { useLocale } from "@/i18n/locale";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { command, type Venue, type Team, type Member } from "./schema";
import { changeTeam } from "./actions";

export type EditorState =
  | { kind: "archiveTeam"; team: Team }
  | { kind: "revokeInvite"; team: Team; invitation: string; expires: string }
  | { kind: "createTeam" }
  | { kind: "joinTeam"; value?: string }
  | { kind: "editTeam" | "leaveTeam" | "addVenue"; team: Team }
  | { kind: "editVenue" | "removeVenue"; team: Team; venue: Venue }
  | { kind: "removeAthlete"; team: Team; member: Member };

export function Editor({
  state,
  close,
  done,
}: {
  state: EditorState;
  close: () => void;
  done: (selected: string | null) => void;
}) {
  const { copy } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { kind } = state;
  const team = "team" in state ? state.team : undefined;
  const venue = "venue" in state ? state.venue : undefined;
  const confirm =
    kind === "archiveTeam" ||
    kind === "revokeInvite" ||
    kind === "removeAthlete" ||
    kind === "leaveTeam" ||
    kind === "removeVenue";
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(data);
    const id = team?.id;
    const parsed = command.safeParse({
      kind,
      id,
      values:
        kind === "addVenue" || kind === "editVenue"
          ? {
              ...values,
              latitude: Number(values.latitude),
              longitude: Number(values.longitude),
            }
          : values,
      invitation: state.kind === "revokeInvite" ? state.invitation : undefined,
      venue: venue?.id,
      athlete: "member" in state ? state.member.athlete_id : undefined,
      value: values.value,
    });
    if (!parsed.success) {
      setError(kind === "joinTeam" ? copy.invalidCode : copy.invalid);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await changeTeam(parsed.data);
      if ("error" in response && response.error) setError(copy[response.error]);
      else done(response.selected ?? null);
    } catch {
      setError(copy.teamError);
    } finally {
      setBusy(false);
    }
  }
  function field(name: string, label: string, value = "", maxLength = 120) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={name}>{label}</Label>
        <Input
          required
          id={name}
          name={name}
          maxLength={maxLength}
          defaultValue={value}
          autoComplete="off"
        />
      </div>
    );
  }
  return (
    <Dialog title={copy[kind]} busy={busy} onClose={close}>
      <form className="space-y-4" onSubmit={send}>
        {(kind === "createTeam" || kind === "editTeam") && (
          <>
            {field("name", copy.teamName, team?.name)}
            {field("sport", copy.sport, team?.sport)}
            {field("institution", copy.institution, team?.institution)}
            <div className="space-y-1.5">
              <Label htmlFor="description">
                {copy.description} · {copy.optional}
              </Label>
              <textarea
                className="min-h-24 w-full rounded-lg border border-input bg-card p-3 text-base focus-visible:ring-2 focus-visible:ring-ring"
                id="description"
                name="description"
                defaultValue={team?.description}
                maxLength={2000}
              />
            </div>
          </>
        )}
        {state.kind === "joinTeam" &&
          field("value", copy.joinInput, state.value, 2048)}
        {(kind === "addVenue" || kind === "editVenue") && (
          <>
            {field("name", copy.venueName, venue?.name)}
            <div className="form-grid">
              {(["latitude", "longitude"] as const).map((axis) => {
                const bound = axis === "latitude" ? 90 : 180;
                return (
                  <div key={axis} className="space-y-1.5">
                    <Label htmlFor={axis}>{copy[axis]}</Label>
                    <Input
                      required
                      type="number"
                      step="any"
                      min={-bound}
                      max={bound}
                      defaultValue={venue?.[axis]}
                      id={axis}
                      name={axis}
                    />
                  </div>
                );
              })}
            </div>
            {field(
              "timezone",
              copy.timezone,
              venue?.timezone ?? "Asia/Colombo",
              64,
            )}
          </>
        )}
        {confirm && (
          <div className="space-y-2 wrap-anywhere">
            <strong>
              {state.kind === "removeAthlete"
                ? state.member.display_name
                : (venue?.name ?? team?.name)}
            </strong>
            <p>
              {state.kind === "archiveTeam"
                ? copy.archiveTeamPrompt
                : state.kind === "revokeInvite"
                  ? copy.revokeInvitePrompt + " · " + state.expires
                  : kind === "leaveTeam"
                    ? copy.leavePrompt
                    : kind === "removeAthlete"
                      ? copy.removePrompt
                      : copy.venuePrompt}
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            onClick={close}
            disabled={busy}
            variant="outline"
          >
            {copy.cancelTeam}
          </Button>
          <Button
            type="submit"
            disabled={busy}
            variant={confirm ? "destructive" : "default"}
          >
            {busy
              ? copy.loading
              : kind === "editTeam" || kind === "editVenue"
                ? copy.save
                : copy[kind]}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
