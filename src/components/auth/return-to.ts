import { navigation } from "@/lib/navigation";

const destinations = new Set([
  "/",
  ...Object.values(navigation)
    .flat()
    .map(({ href }) => href),
]);

/** Keep only known LoadLens destinations while switching forms. */
export function safeAuthReturnTo(value: unknown): string | undefined {
  if (typeof value !== "string" || /[\\\s]/.test(value)) return undefined;
  const [path] = value.split(/[?#]/);
  return destinations.has(path) ? value : undefined;
}

export function authSwitchHref(
  path: "/login" | "/register",
  returnTo: unknown,
) {
  const destination = safeAuthReturnTo(returnTo);
  return destination
    ? `${path}?returnTo=${encodeURIComponent(destination)}`
    : path;
}
