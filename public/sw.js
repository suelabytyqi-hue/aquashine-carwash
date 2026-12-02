const CACHE = "aquashine-v3";
const OFFLINE_URLS = ["/", "/rezervimet", "/rezervim", "/admin"];
const SERVICES_URL = "/api/services";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(OFFLINE_URLS);
    try {
      const response = await fetch(SERVICES_URL, { cache: "no-store" });
      if (response.ok) await cache.put(SERVICES_URL, response);
    } catch (error) {
      console.warn("AquaShine could not cache services during install.", error);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("aquashine-") && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isServicesRequest = url.origin === self.location.origin && url.pathname === SERVICES_URL;
  if (url.pathname.startsWith("/api/") && !isServicesRequest) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(event.request, response.clone());
      } else if (isServicesRequest) {
        const cached = await caches.match(event.request);
        if (cached) return cached;
      }
      return response;
    } catch {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      if (isServicesRequest) {
        return Response.json({ error: "Nuk ka kopje offline të shërbimeve. Lidhu një herë me internetin dhe provo përsëri." }, { status: 503 });
      }
      return (await caches.match(event.request)) || (await caches.match("/"));
    }
  })());
});
