// SYSTEM: Uhrzeit vom Server (ab 0.78.0, Wunsch Lukas: Nacht- und Dämmerungsvögel ohne Schummeln über die Handy-Uhr).
// Holt version.json (immer aus dem Netz, auch am Service Worker vorbei) und liest den Date-Header des Servers.
// Weitergezählt wird mit performance.now() (läuft unabhängig von der Handy-Uhr). Ist die Seite versteckt, wird die
// Zeit verworfen (im Hintergrund zählt performance.now() auf dem iPhone nicht sicher weiter) und beim Zurückkommen
// neu geholt. Ohne Netz: null (dann fliegen keine Vögel, die eine Tageszeit brauchen). Keine Texte, kein Design.
const NEU_HOLEN_MS = 10 * 60 * 1000;

let basis = null; // { server: ms laut Server, mono: performance.now() im selben Moment }
let laeuft = null;

// Jetzt laut Server (ms seit 1970) oder null, solange keine Server-Zeit bekannt ist
export function serverJetzt() {
  if (!basis) return null;
  return basis.server + (performance.now() - basis.mono);
}

async function holen() {
  if (laeuft) return laeuft;
  laeuft = (async () => {
    let uhr = 0;
    try {
      const start = performance.now();
      // ab 1.13.0 (Stabilitäts-Check): mit Zeitgrenze – eine hängende Anfrage blockierte sonst alle weiteren
      // ab 1.18.0: Zeitgrenze per AbortController – AbortSignal.timeout gibt es erst ab iOS 16, ältere Geräte hatten keine Grenze
      const abbruch = typeof AbortController !== 'undefined' ? new AbortController() : null;
      uhr = abbruch ? setTimeout(() => abbruch.abort(), 8000) : 0;
      const antwort = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store', signal: abbruch?.signal });
      const ende = performance.now();
      const server = Date.parse(antwort.headers.get('date') || '');
      if (!antwort.ok || !Number.isFinite(server)) return;
      // Date-Header ist sekundengenau; Mitte der Anfrage als Zeitpunkt
      basis = { server: server + 500, mono: (start + ende) / 2 };
    } catch {
      // offline: bisherige Zeit bleibt (falls sichtbar geblieben), sonst null
    } finally {
      clearTimeout(uhr);
      laeuft = null;
    }
  })();
  return laeuft;
}

export function serverzeitEinrichten() {
  holen();
  setInterval(() => { if (!document.hidden) holen(); }, NEU_HOLEN_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) basis = null;
    else holen();
  });
}
