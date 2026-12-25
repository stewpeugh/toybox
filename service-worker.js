const CACHE_NAME = "toy-chest-arcade-v11";
const ASSETS = [
  "./",
  "./games/pip.html",
  "./games/kpop.html",
  "./games/kpop2.html",
  "./games/totoro.html",
  "./games/mermaid.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./audio/mermaid-bgm.mp3",
  "./audio/kpop-bgm.mp3",
  "./assets/pip/card-cover.webp",
  "./assets/pip/bg-sky.webp",
  "./assets/pip/pip-classic.webp",
  "./assets/pip/pip-unicorn.webp",
  "./assets/pip/star.webp",
  "./assets/kpop/card-cover.webp",
  "./assets/kpop/bg-rooftops.webp",
  "./assets/totoro/card-cover.webp",
  "./assets/totoro/bg-forest.webp",
  "./assets/totoro/totoro.webp",
  "./assets/totoro/acorn.webp",
  "./assets/mermaid/card-cover.webp",
  "./assets/mermaid/coral-dolphin.webp",
  "./assets/mermaid/marina-narwhal.webp",
  "./assets/mermaid/sunny-turtle.webp",
  "./assets/mermaid/pufferfish.webp",
  "./assets/mermaid/starfish.webp",
  "./assets/mermaid/bg-sunny.webp",
  "./assets/mermaid/bg-sunset.webp",
  "./assets/mermaid/bg-starlight.webp",
  "./assets/kpop2/card-cover.webp",
  "./assets/kpop2/rumi.webp",
  "./assets/kpop2/mira.webp",
  "./assets/kpop2/zoey.webp",
  "./assets/kpop2/demon.webp",
  "./assets/kpop2/note.webp",
  "./assets/kpop2/bg-hanok.webp",
  "./assets/kpop2/bg-neon.webp",
  "./assets/kpop2/bg-honmoon.webp"
];

function cleanRedirectedResponse(response) {
  if (!response || !response.redirected) return Promise.resolve(response);
  return response.blob().then(
    (body) =>
      new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          fetch(url, { cache: "reload" }).then((res) => {
            if (!res.ok) throw new Error(`Failed to precache ${url}: ${res.status}`);
            return cleanRedirectedResponse(res).then((clean) => cache.put(url, clean));
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Cache-first: works fully offline once installed. On a real update,
// bump CACHE_NAME above so the new file gets fetched and cached.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cleanRedirectedResponse(cached);
      return fetch(event.request).then((response) => {
        if (response.ok && response.type === "basic") {
          return cleanRedirectedResponse(response).then((clean) => {
            const copy = clean.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            return clean;
          });
        }
        return response;
      }).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("./").then(cleanRedirectedResponse);
        }
        return Response.error();
      });
    })
  );
});
