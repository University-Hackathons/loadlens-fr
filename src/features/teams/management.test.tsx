import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale";
import { Editor, type EditorState } from "./editor";
import { changeTeam } from "./actions";

vi.mock("@/features/auth/server", () => ({
  supabase: async () => ({
    auth: {
      getSession: async () => ({ data: { session: { access_token: "test" } } }),
    },
  }),
}));

const team = {
  id: "8618e193-4493-4145-a67a-b3ff1cfef103",
  name: "College XI",
  sport: "Cricket",
  institution: "College",
  description: "",
  athlete_limit: 25,
};
const invitation = "5e60a663-e82d-4920-8cba-dc1d54b0f502";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.org/api/v1");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 204 })),
  );
});

const cases: [EditorState, string, string, string | null][] = [
  [{ kind: "archiveTeam", team }, "Archive team", "", null],
  [
    { kind: "revokeInvite", team, invitation, expires: "Tomorrow" },
    "Revoke invitation",
    "/invitations/" + invitation,
    team.id,
  ],
];
it.each(cases)(
  "confirms %s and targets the selected team",
  async (state, title, suffix, selected) => {
    const done = vi.fn();
    render(
      <LocaleProvider initialLocale="en">
        <Editor state={state} done={done} close={vi.fn()} />
      </LocaleProvider>,
    );
    expect(screen.getByText(team.name)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: title }));
    await waitFor(() => expect(done).toHaveBeenCalledWith(selected));
    expect(fetch).toHaveBeenCalledWith(
      new URL("https://example.org/api/v1/teams/" + team.id + suffix),
      expect.objectContaining({ method: "DELETE", cache: "no-store" }),
    );
  },
);
it("rejects forged identifiers before contacting the API", async () => {
  expect(
    await changeTeam({
      kind: "revokeInvite",
      id: team.id,
      invitation: "../me",
    }),
  ).toEqual({ error: "invalid" });
  expect(fetch).not.toHaveBeenCalled();
});
