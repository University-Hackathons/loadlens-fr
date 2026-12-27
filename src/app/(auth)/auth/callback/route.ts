import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/features/auth/server";
import { productionSite } from "@/lib/deployment";

export async function GET(request: NextRequest) {
  const codes = request.nextUrl.searchParams.getAll("code");
  const code = codes.length === 1 ? codes[0] : undefined;
  const client =
    code && /^[A-Za-z0-9_-]{1,256}$/.test(code) ? await supabase(true) : null;
  const result =
    client && code ? await client.auth.exchangeCodeForSession(code) : null;
  // The dashboard resolves role and onboarding requirements through FastAPI.
  const path =
    result?.data.session && !result.error ? "/dashboard" : "/auth-error";
  return NextResponse.redirect(
    new URL(path, productionSite() ?? request.nextUrl.origin),
    {
      status: 303,
      headers: {
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
}
