// ARCHITEKTUR: Service Worker für die Homebildschirm-App (ab 0.7.0 mit Zwischenspeicher pro Version).
//
// Vorher: Jede Datei (auch jedes Bild) wurde bei jedem Start zuerst im Netz nachgefragt. Das hat das
// Öffnen und die Karten-Bilder spürbar verlangsamt.
// Jetzt:
//  - Alle Dateien einer Version liegen in einem eigenen Speicher „idlechurch-<version>“ und kommen
//    sofort von dort (auch offline). Die Liste steht in dateien.json (npm run dateien).
//  - Nur version.json wird immer im Netz gefragt. Ist sie neu, lädt der Service Worker die neue
//    Version komplett in einen neuen Speicher und schaltet erst dann um. So gibt es nie eine Mischung
//    aus alten und neuen Dateien. Danach wird der alte Speicher gelöscht.
//  - Fehlt eine Datei (z. B. ein Platzhalter-Bild), merkt sich der Speicher das für diese Version.
//    Sie wird dann nicht bei jedem Start erneut angefragt.
// Ab 0.36.0: Unveränderte Dateien (gleiche Prüfsumme in dateien.json → „pruef“) werden beim Update aus dem alten Speicher
//   kopiert statt neu geladen.
// Die Seite (js/system/update.js) fragt beim Start und beim Zurückholen der App nach einem Update.
// Ab 0.35.2 (Aufräum-Analyse, Bugs B1/B2, S7):
//  - Bei jedem Öffnen der App (navigate) sucht der Service Worker selbst im Hintergrund nach einem Update. So kommt ein
//    Fix auch an, wenn der Code der Seite beim Start abstürzt (vorher blieb die App dann für immer auf dieser Version).
//  - Ein fehlendes Bild (404 unter assets/ oder icons/) bricht das Laden einer Version nicht mehr ab, sondern wird als
//    „fehlt“ gemerkt. Fehlt Code (js/, design/, index.html), bleibt die alte Version – aber schon geladene Dateien werden
//    beim nächsten Versuch nicht noch einmal heruntergeladen (vorher alle 5 Minuten ~10 MB).
//  - Gelöscht werden nur noch eigene Speicher (idlechurch-…), nicht die anderer Seiten unter derselben Adresse.
// Ab 0.89.0 (Wunsch Lukas: kein Neuladen mitten im Spiel): Eine neue Version wird nur noch vorbereitet (ganz geladen,
//   im Meta-Speicher als „bereit“ gemerkt). Umgeschaltet wird erst beim nächsten Öffnen der App (navigate), also hinter
//   dem Ladebildschirm – auch beim Wechsel Hauptmap ↔ Event/Koop (location.reload() ist ein navigate). Bis dahin bekommt die laufende Seite alle Dateien weiter aus der alten Version (kein Gemisch).
//   Ausnahme: gibt es noch gar keine Version (erste Installation), gilt die geladene sofort.

const PRAEFIX = 'idlechurch-';
const META = 'idlechurch-meta';      // merkt sich, welche Version gerade gilt
const FEHLT = 'x-idlechurch-fehlt';   // Kennzeichen für gemerkte fehlende Dateien
const NAVIGATE_WARTEN_MS = 10000;      // ab 0.35.2: Update-Suche beim Öffnen erst nach 10 s (Seite lädt zuerst fertig)
const STRENG_VERSUCHE = 3;             // ab 0.54.0: so oft wird Code mit falscher Prüfsumme abgelehnt, danach wie bisher genommen
const PARALLEL = 8;                    // ab 0.40.3: höchstens so viele Downloads gleichzeitig (vorher alle ~300 auf einmal –
                                       // alte iPhones/Androids brachen dabei ab, dann begann das Laden von vorn)

const pfad = (datei) => new URL(datei, self.registration.scope).href;

async function netzVersion() {
  const antwort = await fetch(pfad('version.json') + '?t=' + Date.now(), { cache: 'no-store' });
  if (!antwort.ok) throw new Error('version.json fehlt');
  const daten = await antwort.json();
  if (typeof daten.version !== 'string') throw new Error('version.json ohne Version');
  return daten.version;
}

async function aktuelleVersion() {
  const meta = await caches.open(META);
  const eintrag = await meta.match('aktuell');
  return eintrag ? eintrag.text() : null;
}

async function versionMerken(version) {
  const meta = await caches.open(META);
  await meta.put('aktuell', new Response(version));
}

// ab 0.89.0: fertig geladene, aber noch nicht geltende Version (null = keine)
async function bereiteVersion() {
  const eintrag = await (await caches.open(META)).match('bereit');
  return eintrag ? eintrag.text() : null;
}

// ab 0.89.0: beim Öffnen der App auf die vorbereitete Version umschalten (vor der Antwort auf die Seite).
// Fehlt ihr Speicher (z. B. vom System gelöscht), wird die Markierung verworfen und die alte Version bleibt.
async function umschalten() {
  try {
    const bereit = await bereiteVersion();
    if (!bereit) return;
    const meta = await caches.open(META);
    if (bereit !== await aktuelleVersion() && (await caches.keys()).includes(PRAEFIX + bereit)) await versionMerken(bereit);
    await meta.delete('bereit');
    const aktuell = await aktuelleVersion();
    for (const n of await caches.keys()) if (eigenerSpeicher(n) && n !== PRAEFIX + aktuell) await caches.delete(n);
  } catch { /* alte Version bleibt */ }
}

// ab 0.36.0: Prüfsummen. dateien.json enthält zusätzlich „pruef“ { pfad: Kurz-Hash }. Der Service Worker merkt sich die
// Prüfsummen der geladenen Version im Meta-Speicher. Bei einem Update werden Dateien mit gleicher Prüfsumme aus dem
// alten Speicher kopiert statt neu geladen (spart Datenvolumen). Fehlt irgendetwas, wird normal geladen.
async function altePruefsummen() {
  try {
    const alt = (await bereiteVersion()) || await aktuelleVersion(); // ab 0.89.0: vorbereitete Version zuerst
    if (!alt) return null;
    const eintrag = await (await caches.open(META)).match('pruef');
    if (!eintrag) return null;
    const daten = JSON.parse(await eintrag.text());
    if (!daten || daten.version !== alt || !daten.pruef || typeof daten.pruef !== 'object') return null;
    return { speicher: await caches.open(PRAEFIX + alt), pruef: daten.pruef };
  } catch {
    return null;
  }
}

// Gleiche Prüfsumme und echte Datei im alten Speicher? Dann diese Antwort, sonst null.
async function ausAltemSpeicher(alt, neuePruef, datei) {
  if (!alt || !neuePruef || typeof neuePruef[datei] !== 'string' || alt.pruef[datei] !== neuePruef[datei]) return null;
  try {
    const alte = await alt.speicher.match(pfad(datei));
    if (alte && alte.ok && !alte.headers.get(FEHLT)) return alte;
  } catch { /* weiter mit normalem Laden */ }
  return null;
}

// ab 0.40.3: arbeitet die Liste mit höchstens „anzahl“ Aufgaben gleichzeitig ab; der erste Fehler bricht ab (wie Promise.all)
async function gleichzeitig(liste, anzahl, aufgabe) {
  let i = 0;
  let abbruch = false;
  const arbeiter = async () => {
    try { while (!abbruch && i < liste.length) await aufgabe(liste[i++]); } catch (fehler) { abbruch = true; throw fehler; }
  };
  await Promise.all(Array.from({ length: Math.min(anzahl, liste.length) }, arbeiter));
}

// Lädt alle Dateien einer Version in ihren Speicher. Erst wenn alles da ist, gilt die Version.
async function versionLaden(version) {
  const name = PRAEFIX + version;
  const speicher = await caches.open(name);
  const liste = await (await fetch(pfad('dateien.json') + '?v=' + encodeURIComponent(version), { cache: 'no-store' })).json();
  // ab 0.69.0 (Sicherheits-Check Claude): nur Dateien der eigenen Seite in den Speicher, nie fremde Adressen
  const dateien = ['./', ...liste.dateien].filter((d) => typeof d === 'string' && new URL(pfad(d)).origin === self.location.origin);
  const neuePruef = liste.pruef && typeof liste.pruef === 'object' ? liste.pruef : null;
  const alt = neuePruef ? await altePruefsummen() : null;
  const gut = {}; // Prüfsummen der Dateien, die wirklich da sind (nicht „fehlt“)
  const versuch = await versuchZaehlen(version);
  await gleichzeitig(dateien, PARALLEL, async (datei) => {
    const url = pfad(datei);
    // ab 0.35.2: Bilder, die schon bei einem früheren (abgebrochenen) Versuch geladen wurden, nicht noch mal laden.
    // Code immer neu laden (sonst könnte eine veraltete Datei aus einem älteren Versuch übrig bleiben).
    if (fehlenErlaubt(datei) && await speicher.match(url)) return; // ungeprüft → beim nächsten Update neu laden
    const alte = await ausAltemSpeicher(alt, neuePruef, datei);
    if (alte) {
      await speicher.put(url, alte);
      gut[datei] = neuePruef[datei];
      return;
    }
    let antwort = await fetch(url, { cache: 'reload' });
    if (antwort.status === 404 && fehlenErlaubt(datei)) {
      await speicher.put(url, new Response('', { headers: { [FEHLT]: '1' } }));
      return;
    }
    if (!antwort.ok) throw new Error(`${datei}: ${antwort.status}`);
    // ab 0.36.0 (Review): nur als „gut“ merken, wenn der Inhalt wirklich zur Prüfsumme passt. Liefert das CDN kurz nach
    // dem Veröffentlichen noch die alte Datei, einmal am Zwischenspeicher vorbei neu laden; passt es dann immer noch
    // nicht, wird die Datei genommen, aber nicht gemerkt (→ beim nächsten Update wieder geladen statt weiterkopiert).
    const soll = neuePruef && neuePruef[datei];
    if (soll && await pruefsumme(antwort) !== soll) {
      const nochmal = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(version), { cache: 'reload' }).catch(() => null);
      if (nochmal && nochmal.ok) antwort = nochmal;
    }
    const ist = soll ? await pruefsumme(antwort) : null;
    const passt = soll && ist === soll;
    // ab 0.54.0 (Stabilitäts-Update): Code mit falscher Prüfsumme (CDN liefert kurz nach dem Veröffentlichen noch die alte
    // Datei) wird nicht mehr sofort genommen – sonst liefen alte und neue Dateien gemischt, bis zur nächsten Version.
    // Die alte Version bleibt, der nächste Versuch (Öffnen der App, alle 5 min) lädt neu. Erst ab dem
    // STRENG_VERSUCHE+1-ten Versuch gilt wieder die alte, nachsichtige Regel (damit ein Update nie für immer hängt).
    if (soll && ist && !passt && !fehlenErlaubt(datei) && versuch <= STRENG_VERSUCHE) throw new Error(`${datei}: Prüfsumme passt nicht`);
    await speicher.put(url, antwort);
    if (passt) gut[datei] = soll;
  });
  // ab 0.89.0: gibt es schon eine Version, nur als „bereit“ merken (umgeschaltet wird beim nächsten Öffnen)
  const aktuell = await aktuelleVersion();
  if (aktuell) await (await caches.open(META)).put('bereit', new Response(version));
  else await versionMerken(version);
  await (await caches.open(META)).put('pruef', new Response(JSON.stringify({ version, pruef: gut })));
  // alte Versionen aufräumen (ab 0.35.2 nur eigene Speicher; ab 0.89.0 bleibt die laufende Version bis zum Umschalten)
  for (const n of await caches.keys()) if (eigenerSpeicher(n) && n !== name && n !== PRAEFIX + aktuell) await caches.delete(n);
}

// ab 0.54.0: der wievielte Versuch, diese Version zu laden? (im Meta-Speicher; neue Version → wieder 1)
async function versuchZaehlen(version) {
  try {
    const meta = await caches.open(META);
    const eintrag = await meta.match('versuch');
    const alt = eintrag ? JSON.parse(await eintrag.text()) : null;
    const n = alt && alt.version === version && Number.isFinite(alt.n) ? alt.n + 1 : 1;
    await meta.put('versuch', new Response(JSON.stringify({ version, n })));
    return n;
  } catch {
    return STRENG_VERSUCHE + 1; // Zähler geht nicht → nachsichtig wie bisher
  }
}

// Erste 16 Hex-Zeichen von SHA-256 (wie werkzeuge/dateiliste.mjs); ohne crypto.subtle → null (dann nie „gut“)
async function pruefsumme(antwort) {
  try {
    const roh = await crypto.subtle.digest('SHA-256', await antwort.clone().arrayBuffer());
    return [...new Uint8Array(roh)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  } catch { return null; }
}

// ab 0.35.2: Bilder dürfen fehlen (Platzhalter), Code nicht
function fehlenErlaubt(datei) {
  return /^(assets|icons)\//.test(datei);
}

// ab 0.35.2: nur eigene Speicher anfassen (META bleibt immer)
function eigenerSpeicher(n) {
  return n.startsWith(PRAEFIX) && n !== META;
}

// Neue Version im Netz? Dann vollständig laden. Gibt true zurück, wenn eine neue Version bereitliegt (ab 0.89.0:
// vorbereitet, noch nicht umgeschaltet – außer bei der ersten Installation).
let laeuft = null;
function aktualisieren() {
  if (!laeuft) {
    laeuft = (async () => {
      const neu = await netzVersion();
      const bereit = await bereiteVersion();
      if (neu === await aktuelleVersion()) {
        if (bereit) await (await caches.open(META)).delete('bereit'); // ab 0.89.0: Version zurückgenommen → nicht umschalten
        return false;
      }
      if (neu === bereit && (await caches.keys()).includes(PRAEFIX + bereit)) return true; // ab 0.89.0: liegt schon bereit
      await versionLaden(neu);
      return true;
    })().finally(() => { laeuft = null; });
  }
  return laeuft;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // Klappt das Laden nicht (z. B. offline), holt fetch die Dateien später einzeln.
  e.waitUntil(aktualisieren().catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Speicher aus 0.6.0 und früher („idlechurch-v1“, erst Netz) wird nicht mehr gebraucht
    const aktuell = await aktuelleVersion();
    const bereit = await bereiteVersion(); // ab 0.89.0: vorbereitete Version nicht löschen
    for (const n of await caches.keys()) {
      if (!eigenerSpeicher(n)) continue; // ab 0.35.2: fremde Speicher derselben Adresse nicht löschen
      if ((!aktuell || n !== PRAEFIX + aktuell) && (!bereit || n !== PRAEFIX + bereit)) await caches.delete(n);
    }
    await self.clients.claim();
  })());
});

// Nachricht von der Seite: „gibt es ein Update?“ → Antwort { neu: true/false }
self.addEventListener('message', (e) => {
  if (!e.data || e.data.art !== 'aktualisieren' || !e.ports[0]) return;
  const port = e.ports[0];
  e.waitUntil(aktualisieren()
    .then((neu) => port.postMessage({ neu }))
    .catch(() => port.postMessage({ neu: false, fehler: true })));
});

self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  const url = new URL(anfrage.url);
  if (anfrage.method !== 'GET' || url.origin !== self.location.origin) return;
  // version.json und dateien.json immer frisch aus dem Netz
  if (/\/(version|dateien)\.json$/.test(url.pathname)) return;
  // ab 0.52.2: Hilfsseite „Spielstand retten“ (rettung/) nie aus dem Speicher – sonst käme dort das Spiel
  if (url.pathname.startsWith(new URL('rettung/', self.registration.scope).pathname)) return;
  // ab 0.81.0: Admin-Panel (admin/) ist kein Teil des Spiels – immer direkt aus dem Netz
  if (url.pathname.startsWith(new URL('admin/', self.registration.scope).pathname)) return;
  // ab 0.85.0: Seite „Rechtliches“ (rechtliches/) nie aus dem Speicher – sonst käme dort das Spiel (navigate → index.html)
  if (url.pathname.startsWith(new URL('rechtliches/', self.registration.scope).pathname)) return;
  // ab 0.59.1: Musik (musik/) direkt aus dem Netz – Audio lädt in Teilen (Range/206), das kann der Speicher nicht
  if (url.pathname.startsWith(new URL('musik/', self.registration.scope).pathname)) return;
  // ab 0.89.0: beim Öffnen der App zuerst auf eine vorbereitete Version umschalten
  e.respondWith(anfrage.mode === 'navigate' ? umschalten().then(() => antworten(anfrage, url)) : antworten(anfrage, url));
  // ab 0.35.2: beim Öffnen der App selbst nach einem Update suchen (auch wenn die Seite danach abstürzt).
  // Erst nach NAVIGATE_WARTEN_MS, damit die Seite ihre Dateien sicher noch aus der alten Version bekommt.
  if (anfrage.mode === 'navigate') {
    e.waitUntil(new Promise((r) => setTimeout(r, NAVIGATE_WARTEN_MS)).then(aktualisieren).catch(() => {}));
  }
});

async function antworten(anfrage, url) {
  const version = await aktuelleVersion();
  const speicher = version ? await caches.open(PRAEFIX + version) : null;
  const schluessel = anfrage.mode === 'navigate' ? pfad('./') : url.origin + url.pathname;
  if (speicher) {
    const gespeichert = await speicher.match(schluessel);
    if (gespeichert) {
      if (gespeichert.headers.get(FEHLT)) return new Response('', { status: 404, statusText: 'Not Found' });
      return gespeichert;
    }
  }
  try {
    const antwort = await fetch(anfrage);
    if (speicher) {
      // ab 0.22.1: nur normale Antworten der eigenen Seite speichern (keine Umleitungen/fremden Inhalte)
      if (antwort.ok && antwort.type === 'basic' && !antwort.redirected) await speicher.put(schluessel, antwort.clone());
      // ab 0.40.3: nur fehlende Bilder merken – ein 404 bei Code (z. B. kurz nach dem Veröffentlichen) nicht bis zur nächsten Version festhalten
      else if (antwort.status === 404 && fehlenErlaubt(url.pathname.slice(new URL(self.registration.scope).pathname.length))) await speicher.put(schluessel, new Response('', { headers: { [FEHLT]: '1' } }));
    }
    return antwort;
  } catch {
    if (anfrage.mode === 'navigate' && speicher) return (await speicher.match(pfad('./'))) || Response.error();
    return Response.error();
  }
}
