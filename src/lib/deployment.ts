const firebaseVariables = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_FIREBASE_VAPID_KEY",
] as const;

function httpsUrl(
  value: string | undefined,
  pathname: string,
): URL | undefined {
  if (!value || !URL.canParse(value)) return;
  const url = new URL(value);
  if (
    url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    !url.port &&
    !url.search &&
    !url.hash &&
    url.pathname.replace(/\/$/, "") === pathname &&
    url.hostname.includes(".") &&
    !url.hostname.endsWith(".localhost") &&
    !url.hostname.endsWith(".local")
  )
    return url;
}

export function productionSite() {
  return httpsUrl(process.env.SITE_URL, "");
}

export function authRedirect(path: "/auth/callback" | "/reset-password") {
  const site = productionSite();
  return site ? new URL(path, site).href : undefined;
}

export function validatesProduction(env: Record<string, string | undefined>) {
  const problems: string[] = [];
  if (!httpsUrl(env.SITE_URL, "")) problems.push("SITE_URL");
  if (!httpsUrl(env.NEXT_PUBLIC_API_URL, "/api/v1"))
    problems.push("NEXT_PUBLIC_API_URL");
  if (!httpsUrl(env.SUPABASE_URL, "")) problems.push("SUPABASE_URL");
  if (
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(env.SUPABASE_PUBLISHABLE_KEY ?? "")
  )
    problems.push("SUPABASE_PUBLISHABLE_KEY");
  const firebase = firebaseVariables.filter((name) => !!env[name]?.trim());
  if (firebase.length && firebase.length !== firebaseVariables.length)
    problems.push(
      ...firebaseVariables.filter((name) => !firebase.includes(name)),
    );
  return problems;
}
