// No Android, recebe o áudio que outro app compartilhou e abre o tradutor com ele. Não guarda mais nada.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "POST" || new URL(e.request.url).pathname !== "/receber") return;
  e.respondWith((async () => {
    const f = (await e.request.formData()).getAll("audio").find((x) => typeof x !== "string");
    if (!f) return Response.redirect("/?audio=vazio", 303);
    await (await caches.open("audio")).put("/recebido-local", new Response(f));
    return Response.redirect("/?audio=local", 303);
  })());
});
