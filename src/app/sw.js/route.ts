import { dictionaries } from "@/i18n/messages";
import { firebaseConfig } from "@/features/notifications/config";

// The sole root worker owns the offline shell and Firebase Messaging.
export function GET() {
  const config = firebaseConfig();
  const offlineMessage = Object.fromEntries(
    Object.entries(dictionaries).map(([locale, messages]) => [
      locale,
      messages.prepareOffline,
    ]),
  );
  const release =
    process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_URL ?? "local";
  const script = `
const RELEASE = ${JSON.stringify(release)};
const offlineMessage = ${JSON.stringify(offlineMessage)};
const SHELL_CACHE = "loadlens-shell-v1";
const STATIC_CACHE = RELEASE === "local" ? "loadlens-static-v1" : "loadlens-static-v1-" + RELEASE;
const SHELL = "/offline";
const publicAssets = ["/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png"];
const isStatic = url => url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");
let refreshing;
async function refreshShell() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    // Only the explicitly anonymous shell is stored; no authenticated pages or RSC responses.
    const response = await fetch(SHELL, {credentials:"omit",cache:"reload",redirect:"error"});
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) throw new Error("Shell unavailable");
    const html = await response.clone().text();
    const assets = new Set(publicAssets);
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const url = new URL(match[1], self.location.origin);
      if (isStatic(url)) assets.add(url.href);
    }
    const staticCache = await caches.open(STATIC_CACHE);
    await Promise.all(Array.from(assets, async asset => {
      const url = new URL(asset,self.location.origin);
      const cached = isStatic(url) && await staticCache.match(url);
      const file = cached || await fetch(url, {credentials:"omit",cache:"reload",redirect:"error"});
      if (!file.ok) throw new Error("Shell asset unavailable");
      if (!cached) await staticCache.put(url,file.clone());
      if (url.pathname.endsWith(".css")) {
        const css = await file.text();
        const fonts = [...css.matchAll(/url\\(["']?([^)"']+[.]woff2)["']?\\)/g)].map(match => new URL(match[1],url));
        await Promise.all(fonts.filter(isStatic).map(async font => {
          if (await staticCache.match(font)) return;
          const response = await fetch(font,{credentials:"omit",redirect:"error"});
          if (response.ok) await staticCache.put(font,response);
        }));
      }
    }));
    await (await caches.open(SHELL_CACHE)).put(SHELL,response);
  })().finally(() => { refreshing = undefined; });
  return refreshing;
}
self.addEventListener("install", event => {
  event.waitUntil(refreshShell().then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if ((name.startsWith("loadlens-shell-") || name.startsWith("loadlens-static-")) && name !== SHELL_CACHE && name !== STATIC_CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type === "refresh-offline-shell") event.waitUntil(refreshShell().catch(() => undefined));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch {
        const shell = await (await caches.open(SHELL_CACHE)).match(SHELL);
        if (url.pathname === SHELL && shell) return shell;
        if (shell) return Response.redirect(new URL(SHELL,self.location.origin).href,302);
        const language = self.navigator.language.split("-")[0];
        const locale = Object.hasOwn(offlineMessage,language) ? language : "en";
        return new Response(offlineMessage[locale],{status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Content-Language":locale}});
      }
    })());
    return;
  }
  if (isStatic(url) || publicAssets.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(url);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(url,response.clone());
      return response;
    })());
  }
});
self.addEventListener("notificationclick", event => {
  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil((async () => {
    const destination = new URL("/notifications", self.location.origin).href;
    const clients = await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const client = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (client) { await client.navigate(destination); await client.focus(); }
    else await self.clients.openWindow(destination);
  })());
});
${
  config
    ? `
try {
importScripts("https://www.gstatic.com/firebasejs/13.0.0/firebase-app-compat.js","https://www.gstatic.com/firebasejs/13.0.0/firebase-messaging-compat.js");
firebase.initializeApp(${JSON.stringify(config.options)});
firebase.messaging().onBackgroundMessage(payload => {
  if (!payload.notification) return self.registration.showNotification("LoadLens", {body:"Open LoadLens to view an update."});
});
} catch { /* Offline shell remains usable when Firebase is unavailable. */ }
`
    : ""
}
`;
  return new Response(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
      "Service-Worker-Allowed": "/",
    },
  });
}
