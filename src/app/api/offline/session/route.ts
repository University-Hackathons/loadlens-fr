import { supabase, profileRequest } from "@/features/auth/server";
import { ApiError } from "@/services/api";

export async function GET() {
  try {
    const client = await supabase(true);
    if (!client) return Response.json({ error: "auth" }, { status: 401 });
    const profile = await profileRequest(client);
    if (profile.status !== "active" || profile.role !== "athlete")
      return Response.json({ error: "auth" }, { status: 403 });
    return Response.json(
      { accountId: profile.id, timezone: profile.timezone },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const status =
      error instanceof ApiError && [401, 403, 404].includes(error.status ?? 0)
        ? 401
        : 503;
    return Response.json(
      { error: "unavailable" },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
