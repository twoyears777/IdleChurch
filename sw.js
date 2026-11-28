// ARCHITEKTUR: Service Worker für die Homebildschirm-App.
// Strategie "erst Netz, dann Speicher": Online gibt es immer die neuesten Dateien
// (Updates kommen automatisch), offline spielt die App aus dem Zwischenspeicher.
const SPEICHER = 'idlechurch-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(['./', './index.html'])).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== SPEICHER) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      // no-cache: am Browser-Zwischenspeicher vorbei beim Server nachfragen
      const antwort = await fetch(anfrage, { cache: 'no-cache' });
      if (antwort.ok) {
        const kopie = antwort.clone();
        caches.open(SPEICHER).then((c) => c.put(anfrage, kopie)).catch(() => {});
      }
      return antwort;
    } catch {
      const gespeichert = await caches.match(anfrage, { ignoreSearch: true });
      if (gespeichert) return gespeichert;
      if (anfrage.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
