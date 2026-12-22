import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "./features/auth/client";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = serverClient({
    getAll: () => request.cookies.getAll(),
    setAll(changes, headers) {
      for (const { name, value } of changes) request.cookies.set(name, value);
      const previous = response;
      response = NextResponse.next({ request });
      for (const cookie of previous.cookies.getAll())
        response.cookies.set(cookie);
      for (const { name, value, options } of changes)
        response.cookies.set(name, value, options);
      for (const [key, value] of Object.entries(headers))
        response.headers.set(key, value);
      response.headers.set("Cache-Control", "private, no-store");
    },
  });
  if (client) await client.auth.getClaims();
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sw\\.js$|manifest\\.webmanifest$|offline$|.*\\.(?:svg|png|jpg|webp|woff2)$).*)",
  ],
};
