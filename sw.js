const CACHE = "sara-mikuy-v11";
const SHELL = ["./", "./index.html", "./bundle.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-180.png", "./fonts/funnel-display.woff2", "./fonts/funnel-sans.woff2"];
// fotos: se guardan aparte para que una que falle no bloquee la instalación
const PHOTOS = ["a-almuerzo", "a-cena", "a-desayuno", "b-almuerzo", "b-cena", "b-desayuno", "c-almuerzo", "c-cena", "c-desayuno", "cristel-piernas", "cristel-torso", "d-almuerzo", "d-cena", "d-desayuno", "morgan-campo", "morgan-piernas", "morgan-torso", "s1-atun", "s1-habas", "s1-queso", "s1-tarwi", "s2-huevo", "s2-leche-avena", "s2-palta", "s2-yogur"].map((n) => `./img/${n}.webp`);
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).then(() => Promise.allSettled(PHOTOS.map((u) => c.add(u))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sara-mikuy-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
// red primero (para recibir actualizaciones), caché como respaldo sin internet
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          // no guardar errores ni la pantalla de contraseña
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});
