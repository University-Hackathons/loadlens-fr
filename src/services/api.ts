import { z } from "zod";

type ApiErrorKind = "configuration" | "path" | "network" | "http" | "response";

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function apiUrl(path: string) {
  const raw = process.env.NEXT_PUBLIC_API_URL;
  if (!raw || !URL.canParse(raw)) {
    throw new ApiError(
      "configuration",
      "Set NEXT_PUBLIC_API_URL to the public API base URL.",
    );
  }

  const base = new URL(raw);
  if (
    !["http:", "https:"].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new ApiError("configuration", "Invalid NEXT_PUBLIC_API_URL.");
  }

  base.pathname = base.pathname.replace(/\/*$/, "/");
  const relative = path.replace(/^\//, "");
  if (
    relative.startsWith("/") ||
    URL.canParse(relative) ||
    !URL.canParse(relative, base)
  ) {
    throw new ApiError("path", "Expected a relative API path.");
  }

  const url = new URL(relative, base);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
    throw new ApiError("path", "Path is outside the API base URL.");
  }
  return url;
}

// Pass z.void() for endpoints that return an empty body.
export async function apiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const url = apiUrl(path);
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let response: Response;
  let text: string;
  try {
    response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      throw new ApiError(
        "http",
        `API request failed (HTTP ${response.status}).`,
        response.status,
      );
    }
    text = await response.text();
  } catch (error) {
    if (error instanceof ApiError || options.signal?.aborted) throw error;
    throw new ApiError("network", "Could not reach the API.");
  }

  let data: unknown;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    throw new ApiError(
      "response",
      "Expected JSON from the API.",
      response.status,
    );
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError(
      "response",
      "Unexpected API response shape.",
      response.status,
    );
  }
  return result.data;
}
