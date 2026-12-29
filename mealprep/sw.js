// Salva l'app sul telefono per usarla offline. Cambia VERSION a ogni aggiornamento.
// Cancella solo le proprie cache: sullo stesso sito vivono anche la pagina iniziale e /lavatrice/ (Oblò).
const VERSION = "schiscia-v5";
// Le illustrazioni hanno una memoria a parte: non cambiano a ogni aggiornamento e il loro indirizzo contiene già la versione.
const ART = "schiscia-disegni";
const CORE = ["./", "./index.html", "./style.css", "./data.js", "./prices.js", "./profile.js", "./nutri.js", "./disegni-indice.js", "./disegni.js", "./duo.js", "./app.js", "./week.js", "./cucina.js", "./oggi.js", "./extras.js", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("schiscia-") && k !== VERSION && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.includes("/img/")) {
    e.respondWith(caches.open(ART).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { c.put(req, r.clone()); c.keys().then(ks => ks.forEach(k => { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); })); }
      return r;
    }))));
    return;
  }
  // File dell'app: prima la rete (così arrivano gli aggiornamenti), se offline la copia salvata
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(hit => hit || caches.match("./index.html"))));
    return;
  }
  // Font di Google: prima la copia salvata
  if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return r; })));
  }
});
