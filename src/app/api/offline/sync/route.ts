import { z } from "zod";
import { supabase, profileRequest } from "@/features/auth/server";
import { ApiError, apiRequest } from "@/services/api";
import {
  conflictSnapshot,
  syncResponse,
  trainingPayload,
  wellnessPayload,
} from "@/features/offline/model";
import { shiftDate } from "@/features/wellness/schema";

const key = z.object({ idempotency_id: z.uuid() });
const common = z.object({ client_timestamp: z.iso.datetime({ offset: true }) });
const record = z.union([
  common.extend({
    kind: z.literal("training"),
    operation: z.literal("create"),
    data: trainingPayload.extend(key.shape),
  }),
  common.extend({
    kind: z.literal("wellness"),
    operation: z.literal("create"),
    data: wellnessPayload.extend(key.shape),
  }),
  common.extend({
    kind: z.literal("wellness"),
    operation: z.literal("update"),
    record_id: z.uuid(),
    base_version: z.number().int().positive(),
    data: wellnessPayload.extend(key.shape),
  }),
]);
const body = z.object({
  account_id: z.uuid(),
  records: z.array(record).length(1),
});
const headers = { "Cache-Control": "no-store" };
function failure(status: number) {
  return Response.json(
    { error: "offline_sync_unavailable" },
    { status, headers },
  );
}
function errorStatus(error: unknown) {
  return error instanceof ApiError && error.status && error.status < 500
    ? error.status
    : 503;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return failure(403);
  if (origin) {
    const source = URL.canParse(origin) ? new URL(origin) : null;
    const target = new URL(request.url);
    // Next may normalize its internal request URL to localhost. Match the
    // browser's actual Host as well, while still rejecting cross-origin POSTs.
    const host = request.headers.get("host");
    const protocol =
      request.headers.get("x-forwarded-proto") ?? target.protocol.slice(0, -1);
    if (
      !source ||
      (source.host !== target.host && source.host !== host) ||
      source.protocol !== protocol + ":"
    )
      return failure(403);
  }
  const validated = body.safeParse(await request.json().catch(() => null));
  if (!validated.success) return failure(422);
  try {
    const client = await supabase(true);
    const session = (await client?.auth.getSession())?.data.session;
    if (!session) return failure(401);
    const result = await apiRequest("sync/batch", syncResponse, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validated.data),
      signal: AbortSignal.timeout(18000),
    });
    return Response.json(result, { headers });
  } catch (error) {
    return failure(errorStatus(error));
  }
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const input = z
    .object({ account_id: z.uuid(), date: z.iso.date() })
    .safeParse(Object.fromEntries(query));
  if (!input.success) return failure(422);
  try {
    const client = await supabase(true);
    if (!client) return failure(401);
    const profile = await profileRequest(client);
    if (
      profile.id !== input.data.account_id ||
      profile.role !== "athlete" ||
      profile.status !== "active"
    )
      return failure(403);
    const session = (await client.auth.getSession()).data.session;
    if (!session) return failure(401);
    const { date } = input.data;
    const params = new URLSearchParams({
      start: date,
      until: shiftDate(date, 1),
      limit: "1",
    });
    const result = await apiRequest(
      "wellness-logs?" + params,
      z.object({ items: z.array(conflictSnapshot) }),
      {
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + session.access_token },
      },
    );
    return Response.json(result.items[0] ?? null, { headers });
  } catch (error) {
    return failure(errorStatus(error));
  }
}
