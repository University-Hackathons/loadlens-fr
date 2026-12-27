import { workerPath, workerOptions } from "@/features/offline/worker";
import { firebaseConfig } from "./config";
import type { PushState } from "./model";

export function browserPushState(): PushState {
  if (
    typeof window === "undefined" ||
    !window.isSecureContext ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  )
    return "unsupported";
  if (Notification.permission === "denied") return "denied";
  if (!firebaseConfig()) return "unconfigured";
  return Notification.permission;
}
async function messaging() {
  const config = firebaseConfig();
  if (!config) return null;
  const [app, sdk] = await Promise.all([
    import("@firebase/app"),
    import("@firebase/messaging"),
  ]);
  if (!(await sdk.isSupported())) return null;
  const instance =
    app.getApps().find((a) => a.name === "loadlens-push") ??
    app.initializeApp(config.options, "loadlens-push");
  return { sdk, instance: sdk.getMessaging(instance), config };
}

function sharedWorker(registration: ServiceWorkerRegistration) {
  const worker =
    registration.active ?? registration.waiting ?? registration.installing;
  return worker && new URL(worker.scriptURL).pathname === workerPath;
}

export async function enableBrowserPush(): Promise<{
  state: PushState;
  token?: string;
}> {
  let state = browserPushState();
  if (state === "default") state = await Notification.requestPermission();
  if (state !== "granted") return { state };
  return refreshBrowserPush();
}

// Called only for a granted permission or a previously registered session.
export async function refreshBrowserPush(): Promise<{
  state: PushState;
  token?: string;
}> {
  const state = browserPushState();
  if (state !== "granted") return { state };
  const client = await messaging();
  if (!client) return { state: "unsupported" };
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing && !sharedWorker(existing))
    throw new Error("Conflicting service worker");
  const registration =
    existing ??
    (await navigator.serviceWorker.register(workerPath, workerOptions));
  const ready = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error("Service worker activation timed out")),
        15000,
      ),
    ),
  ]);
  if (ready.scope !== registration.scope || !sharedWorker(ready))
    throw new Error("Conflicting service worker");
  if (Notification.permission !== "granted")
    return { state: Notification.permission };
  const token = await client.sdk.getToken(client.instance, {
    vapidKey: client.config.vapidKey,
    serviceWorkerRegistration: ready,
  });
  if (!token) throw new Error("Push token unavailable");
  return { state, token };
}

export async function subscribeForeground(refresh: () => void) {
  if (browserPushState() !== "granted") return;
  const client = await messaging();
  return client?.sdk.onMessage(client.instance, refresh);
}

export async function unsubscribeLocal() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator))
    return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  if (!registration || !sharedWorker(registration)) return;
  await (await registration.pushManager.getSubscription())?.unsubscribe();
}
