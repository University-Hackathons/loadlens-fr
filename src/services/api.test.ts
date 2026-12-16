// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { z } from "zod";
import { apiRequest } from "./api";

const base = "https://example.test/api/v1";
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", base);
  vi.stubGlobal("fetch", fetchMock.mockReset());
});

it("preserves the version prefix, caller headers and typed JSON", async () => {
  fetchMock.mockResolvedValue(Response.json({ id: 7 }));
  const data = await apiRequest(
    "/items?limit=1",
    z.object({ id: z.number() }),
    {
      headers: { "Accept-Language": "ta" },
    },
  );
  expect(data.id).toBe(7);
  const [url, options] = fetchMock.mock.calls[0];
  expect(String(url)).toBe(base + "/items?limit=1");
  const headers = new Headers(options?.headers);
  expect(headers.get("Accept")).toBe("application/json");
  expect(headers.get("Accept-Language")).toBe("ta");
});

it("supports no-content responses", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  await expect(
    apiRequest("items", z.void(), { method: "DELETE" }),
  ).resolves.toBeUndefined();
});

it.each([
  undefined,
  "bad url",
  "file:///tmp",
  "https://user:pass@example.test",
])("fails before fetching with invalid configuration %s", async (value) => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", value);
  await expect(apiRequest("items", z.unknown())).rejects.toMatchObject({
    kind: "configuration",
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each(["https://other.test", "//other.test", "../private"])(
  "rejects a path outside the API base %s",
  async (path) => {
    await expect(apiRequest(path, z.unknown())).rejects.toMatchObject({
      kind: "path",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

it.each([401, 422, 503])(
  "exposes HTTP %i without echoing the response body",
  async (status) => {
    fetchMock.mockResolvedValue(new Response("private", { status }));
    await expect(apiRequest("items", z.unknown())).rejects.toMatchObject({
      name: "ApiError",
      kind: "http",
      status,
      message: expect.not.stringContaining("private"),
    });
  },
);

it.each(["<html>", '{"id":"wrong"}'])(
  "rejects invalid JSON or schema %s",
  async (body) => {
    fetchMock.mockResolvedValue(new Response(body));
    await expect(
      apiRequest("items", z.object({ id: z.number() })),
    ).rejects.toMatchObject({ kind: "response" });
  },
);

it("normalizes connection failures", async () => {
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));
  await expect(apiRequest("items", z.unknown())).rejects.toMatchObject({
    kind: "network",
  });
});

it("preserves cancellation", async () => {
  const signal = AbortSignal.abort();
  fetchMock.mockRejectedValue(signal.reason);
  await expect(apiRequest("items", z.unknown(), { signal })).rejects.toBe(
    signal.reason,
  );
});
