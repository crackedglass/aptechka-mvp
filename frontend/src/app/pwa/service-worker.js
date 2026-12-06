import offlinePage from "./offline.html?raw";

const start = new URL(self.registration.scope);
const index = new URL("index.html", start);

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (
    url.origin !== start.origin ||
    (url.pathname !== start.pathname && url.pathname !== index.pathname)
  )
    return;

  event.respondWith(
    fetch(request, { cache: "no-store" }).catch(
      () =>
        new Response(offlinePage, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }),
    ),
  );
});
