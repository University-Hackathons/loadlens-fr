import { firebaseConfig } from "@/features/notifications/config";

// Shared root worker: future PWA lifecycle and caching can be added here.
export function GET() {
  const config = firebaseConfig();
  const script = `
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
importScripts("https://www.gstatic.com/firebasejs/13.0.0/firebase-app-compat.js","https://www.gstatic.com/firebasejs/13.0.0/firebase-messaging-compat.js");
firebase.initializeApp(${JSON.stringify(config.options)});
firebase.messaging().onBackgroundMessage(payload => {
  if (!payload.notification) return self.registration.showNotification("LoadLens", {body:"Open LoadLens to view an update."});
});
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
