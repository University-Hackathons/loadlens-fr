import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiRequest } from "@/services/api";
import { serverClient } from "./client";
import { profileSchema, destination, type Profile } from "./schema";

export async function supabase(write = false) {
  const jar = await cookies();
  return serverClient({
    getAll: () => jar.getAll(),
    setAll(changes) {
      if (write)
        for (const { name, value, options } of changes)
          jar.set(name, value, options);
    },
  });
}

type Client = NonNullable<Awaited<ReturnType<typeof supabase>>>;
type Operation =
  | { path: "auth/me"; workspace?: Profile["role"] }
  | {
      path: "auth/bootstrap";
      body: {
        display_name: string;
        language: Profile["language"];
        age_band: "under_18" | "18_plus";
        apply_for_coaching: boolean;
        accepted_policy: "v1";
      };
    }
  | {
      path: "users/me";
      body: Partial<Pick<Profile, "display_name" | "language">>;
    };

export async function profileRequest(
  client: Client,
  op: Operation = { path: "auth/me" },
) {
  // Only transport the credential. FastAPI verifies the token and live session.
  const {
    data: { session },
  } = await client.auth.getSession();
  if (!session) throw new ApiError("http", "Session required", 401);
  const path =
    op.path === "auth/me" && op.workspace
      ? op.path + "?workspace=" + op.workspace
      : op.path;
  return apiRequest(path, profileSchema, {
    method:
      op.path === "auth/me"
        ? "GET"
        : op.path === "auth/bootstrap"
          ? "POST"
          : "PATCH",
    cache: "no-store",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + session.access_token,
      "Content-Type": "application/json",
    },
    body: "body" in op ? JSON.stringify(op.body) : undefined,
  });
}

export function handleFailure(error: unknown): never {
  if (error instanceof ApiError) {
    if (error.status === 401) redirect("/login?expired=1");
    if (error.status === 403) redirect("/unauthorized");
    if (error.status === 404) redirect("/onboarding");
  }
  redirect("/auth-error");
}

export async function requireProfile(
  expected?: Profile["role"] | "settings" | "pending",
) {
  const client = await supabase();
  if (!client) redirect("/login");
  const workspace =
    expected === "settings" || expected === "pending" ? undefined : expected;
  const profile = await profileRequest(client, {
    path: "auth/me",
    workspace,
  }).catch(async (error) => {
    if (workspace && error instanceof ApiError && error.status === 403) {
      const own = await profileRequest(client).catch(handleFailure);
      if (own.status !== "active") redirect("/pending");
    }
    return handleFailure(error);
  });
  if (!expected) redirect(destination(profile));
  if (profile.status !== "active") {
    if (expected !== "pending") redirect("/pending");
  } else if (expected === "pending") redirect(destination(profile));
  else if (expected !== "settings" && profile.role !== expected)
    redirect("/unauthorized");
  return profile;
}

export async function onboardingDefaults() {
  const client = await supabase();
  if (!client) redirect("/login");
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login?expired=1");
  try {
    const existing = await profileRequest(client);
    redirect(destination(existing));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status !== 404) handleFailure(error);
  }
  const meta = user.user_metadata;
  return {
    display_name:
      typeof meta.display_name === "string"
        ? meta.display_name.slice(0, 80)
        : "",
    choice: meta.choice === "coach" ? "coach" : "athlete",
    language:
      meta.language === "si" || meta.language === "ta"
        ? String(meta.language)
        : "en",
  };
}

// Returning visitors can resume a live session from the public sign-in links.
// A stale cookie must never prevent a fresh login.
export async function resumeSession() {
  const client = await supabase();
  if (!client) return;
  const profile = await profileRequest(client).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404)
      redirect("/onboarding");
    return null;
  });
  if (profile) redirect(destination(profile));
}
