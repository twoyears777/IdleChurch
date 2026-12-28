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
// Ab 1.12.2 (Abstürze beim Update auf dem iPhone, Lukas 20.12.2026): kein Speicher pro Version mehr. Alle Dateien liegen
//   in EINEM Inhalts-Speicher „idlechurch-inhalt“ unter ihrer Prüfsumme; je Version gibt es nur eine kleine Liste
//   „Datei → Ort“ im Meta-Speicher. Ein Update lädt nur die geänderten Dateien und kopiert nichts mehr (vorher bei jedem
//   Update alle ~1000 Dateien). Abgebrochene Versuche behalten ihren Fortschritt. Alte Speicher „idlechurch-<version>“
//   bleiben beim Umstieg liegen, solange eine Liste noch auf unveränderte Dateien darin zeigt.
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
const META = 'idlechurch-meta';      // merkt sich, welche Version gerade gilt (und ab 1.12.2 die Liste je Version)
const INHALT = 'idlechurch-inhalt';  // ab 1.12.2: alle Dateien, abgelegt unter ihrer Prüfsumme (von allen Versionen geteilt)
const FEHLT = 'x-idlechurch-fehlt';   // Kennzeichen für gemerkte fehlende Dateien
const NAVIGATE_WARTEN_MS = 10000;      // ab 0.35.2: Update-Suche beim Öffnen erst nach 10 s (Seite lädt zuerst fertig)
const STRENG_VERSUCHE = 3;             // ab 0.54.0: so oft wird Code mit falscher Prüfsumme abgelehnt, danach wie bisher genommen
const PARALLEL = 8;                    // ab 0.40.3: höchstens so viele Downloads gleichzeitig (vorher alle ~300 auf einmal –
                                       // alte iPhones/Androids brachen dabei ab, dann begann das Laden von vorn)

const pfad = (datei) => new URL(datei, self.registration.scope).href;

// ab 1.17.0 (Stabilitäts-Update C11): Downloads fürs Update mit Zeitlimit – eine hängende Verbindung (Funkloch) hielt das
// Update sonst unbegrenzt fest. Anfragen der laufenden Seite (antworten) bleiben ohne Limit (der Browser bricht selbst ab).
const NETZ_LIMIT_MS = 30000;
async function netz(url, optionen) {
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), NETZ_LIMIT_MS);
  try { return await fetch(url, { ...optionen, signal: abbruch.signal }); } finally { clearTimeout(uhr); }
}

async function netzVersion() {
  const antwort = await netz(pfad('version.json') + '?t=' + Date.now(), { cache: 'no-store' });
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

// ---------- ab 1.12.2: gemeinsamer Inhalts-Speicher + Liste je Version ----------
// Liste einer Version (im Meta-Speicher unter „liste-<version>“): { e: { pfadname: ort } }. ort sagt, wo die Datei liegt:
//   'p=<prüfsumme>'            im Inhalts-Speicher, geprüft (wird von jeder Version mit gleicher Prüfsumme mitbenutzt)
//   'v=<version>'              im Inhalts-Speicher, ungeprüft (keine oder falsche Prüfsumme) – gilt nur für diese Version
//   'alt=<version>;<prüfsumme>' noch im alten Speicher „idlechurch-<version>“ (von einem Service Worker vor 1.12.2)
//   null                       Bild fehlt (404 gemerkt)
const listen = new Map(); // version → { e, alt: Set der gebrauchten alten Speicher }
const listenName = (version) => 'liste-' + encodeURIComponent(version);
const pfadname = (datei) => new URL(pfad(datei)).pathname;
const inhaltName = (name, ort) => self.location.origin + name + '?' + ort;

async function listeLesen(version) {
  if (!version) return null;
  if (listen.has(version)) return listen.get(version);
  try {
    const eintrag = await (await caches.open(META)).match(listenName(version));
    if (!eintrag) return null;
    const daten = JSON.parse(await eintrag.text());
    if (!daten || !daten.e || typeof daten.e !== 'object') return null;
    const liste = { e: daten.e };
    listen.set(version, liste);
    return liste;
  } catch {
    return null;
  }
}

async function listeSchreiben(version, e) {
  listen.set(version, { e });
  await (await caches.open(META)).put(listenName(version), new Response(JSON.stringify({ version, e })));
}

// Datei, die nicht in der Liste stand (oder im Speicher fehlte), nachtragen – wie früher das Nachspeichern je Version
async function listeErgaenzen(version, name, ort) {
  try {
    const liste = await listeLesen(version);
    if (!liste) return;
    liste.e[name] = ort;
    await listeSchreiben(version, liste.e);
  } catch { /* nur nicht gemerkt */ }
}

// alter Speicher eines Eintrags 'alt=<version>;<prüfsumme>' (sonst null)
const altVon = (ort) => (typeof ort === 'string' && ort.startsWith('alt=') ? ort.slice(4, ort.lastIndexOf(';')) : null);

// Ist diese Version vollständig da (neue Liste oder alter Speicher)?
async function versionDa(version) {
  if (!version) return false;
  return !!(await listeLesen(version)) || (await caches.keys()).includes(PRAEFIX + version);
}

// Räumt auf: alte Speicher und Listen, die weder zur laufenden noch zur vorbereiteten Version gehören.
// inhaltAuch: auch nicht mehr gebrauchte Dateien im Inhalts-Speicher löschen. Nur direkt nach dem Laden einer Version
// oder nach dem Umschalten – sonst ginge der Fortschritt eines abgebrochenen Ladens verloren.
async function aufraeumen(inhaltAuch) {
  const behalten = [await aktuelleVersion(), await bereiteVersion()].filter(Boolean);
  const alteSpeicher = new Set();
  const gebraucht = new Set();
  for (const v of behalten) {
    const liste = await listeLesen(v);
    // ab 1.20.5: der eigene alte Speicher „idlechurch-<version>“ bleibt nur, solange die Version noch keine Liste hat
    if (!liste) { alteSpeicher.add(PRAEFIX + v); continue; }
    for (const [name, ort] of Object.entries(liste.e)) {
      if (!ort) continue;
      const alt = altVon(ort);
      if (alt) alteSpeicher.add(PRAEFIX + alt); else gebraucht.add(inhaltName(name, ort));
    }
  }
  for (const n of await caches.keys()) if (eigenerSpeicher(n) && !alteSpeicher.has(n)) await caches.delete(n);
  const meta = await caches.open(META);
  const listenBehalten = new Set(behalten.map((v) => new URL(listenName(v), self.registration.scope).pathname));
  for (const k of await meta.keys()) {
    const name = new URL(k.url).pathname;
    if (/\/liste-[^/]*$/.test(name) && !listenBehalten.has(name)) await meta.delete(k);
  }
  for (const v of [...listen.keys()]) if (!behalten.includes(v)) listen.delete(v);
  if (!inhaltAuch) return;
  const inhalt = await caches.open(INHALT);
  for (const k of await inhalt.keys()) if (!gebraucht.has(k.url)) await inhalt.delete(k);
}

// ab 0.89.0: beim Öffnen der App auf die vorbereitete Version umschalten (vor der Antwort auf die Seite).
// Fehlt sie (z. B. vom System gelöscht), wird die Markierung verworfen und die alte Version bleibt.
async function umschalten() {
  try {
    const bereit = await bereiteVersion();
    if (!bereit) return;
    const meta = await caches.open(META);
    if (bereit !== await aktuelleVersion() && await versionDa(bereit)) await versionMerken(bereit);
    await meta.delete('bereit');
    await aufraeumen(!laeuft); // läuft gerade ein Laden, bleiben dessen Dateien liegen
  } catch { /* alte Version bleibt */ }
}

// ab 0.36.0: Prüfsummen. dateien.json enthält zusätzlich „pruef“ { pfad: Kurz-Hash }.
// Ab 1.12.2 liegen Dateien unter ihrer Prüfsumme im Inhalts-Speicher – eine unveränderte Datei ist beim Update einfach
// schon da (kein Kopieren mehr). Nur für den Umstieg: Prüfsummen, die ein Service Worker vor 1.12.2 für seinen alten
// Speicher „idlechurch-<version>“ gemerkt hat (Meta „pruef“). Solche Dateien bleiben dort liegen (Eintrag 'alt=…').
// ab 0.40.3: arbeitet die Liste mit höchstens „anzahl“ Aufgaben gleichzeitig ab; der erste Fehler bricht ab (wie Promise.all)
async function gleichzeitig(liste, anzahl, aufgabe) {
  let i = 0;
  let abbruch = false;
  const arbeiter = async () => {
    try { while (!abbruch && i < liste.length) await aufgabe(liste[i++]); } catch (fehler) { abbruch = true; throw fehler; }
  };
  await Promise.all(Array.from({ length: Math.min(anzahl, liste.length) }, arbeiter));
}

// Lädt alle Dateien einer Version. Erst wenn alles da ist, gilt die Version (ihre Liste wird geschrieben).
// Ab 1.12.2 (Abstürze beim Update, Lukas 20.12.2026): nichts wird mehr umkopiert. Vorher wanderten bei jedem Update alle
// ~1000 Dateien (22 MB) in einen neuen Speicher – auf dem iPhone riss das die laufende App mit (Whitescreen, Neustart).
async function versionLaden(version) {
  const inhalt = await caches.open(INHALT);
  const liste = await (await netz(pfad('dateien.json') + '?v=' + encodeURIComponent(version), { cache: 'no-store' })).json();
  // ab 0.69.0 (Sicherheits-Check Claude): nur Dateien der eigenen Seite in den Speicher, nie fremde Adressen
  const dateien = ['./', ...liste.dateien].filter((d) => typeof d === 'string' && new URL(pfad(d)).origin === self.location.origin);
  const neuePruef = liste.pruef && typeof liste.pruef === 'object' ? liste.pruef : null;
  const da = new Set((await inhalt.keys()).map((k) => k.url)); // ein Abruf statt einer Nachfrage je Datei
  const eigen = 'v=' + version;
  const e = {};
  const versuch = await versuchLesen(version);
  await gleichzeitig(dateien, PARALLEL, async (datei) => {
    const url = pfad(datei);
    const name = pfadname(datei);
    // ab 1.13.0 (Stabilitäts-Check): die Startseite „./“ ist dieselbe Datei wie index.html → gleiche Prüfsumme. Vorher
    // wurde sie ungeprüft genommen (alte Seite mit neuem Code, wenn das CDN kurz nach dem Veröffentlichen hinterherhing).
    const pruefName = datei === './' ? 'index.html' : datei;
    const soll = neuePruef && typeof neuePruef[pruefName] === 'string' ? neuePruef[pruefName] : null;
    if (soll) {
      // schon im Inhalts-Speicher (aus einer früheren Version oder einem abgebrochenen Versuch) → fertig
      if (da.has(inhaltName(name, 'p=' + soll))) { e[name] = 'p=' + soll; return; }
      // ab 1.20.5: nichts bleibt mehr in einem alten Speicher „idlechurch-<version>“ (siehe hatAltes) – einmal frisch aus dem Netz
    }
    // ab 0.35.2: Bilder, die schon bei einem früheren (abgebrochenen) Versuch ungeprüft geladen wurden, nicht noch mal laden.
    // Code ohne passende Prüfsumme immer neu laden (sonst könnte eine veraltete Datei aus einem älteren Versuch übrig bleiben).
    if (fehlenErlaubt(datei) && da.has(inhaltName(name, eigen))) { e[name] = eigen; return; }
    let antwort = await netz(url, { cache: 'reload' });
    // ab 1.29.0: Steht die Datei mit Prüfsumme in dateien.json, gibt es sie, und das 404 war ein Aussetzer: false = beim Benutzen frisch aus dem
    // Netz holen. null (gibt es nicht) sperrte sie sonst bis zur nächsten Version, und DESERT startet nicht ohne alle Bilder
    if (antwort.status === 404 && fehlenErlaubt(datei)) { e[name] = soll ? false : null; return; }
    if (!antwort.ok) throw new Error(`${datei}: ${antwort.status}`);
    // ab 0.36.0 (Review): nur unter der Prüfsumme ablegen, wenn der Inhalt wirklich passt. Liefert das CDN kurz nach
    // dem Veröffentlichen noch die alte Datei, einmal am Zwischenspeicher vorbei neu laden; passt es dann immer noch
    // nicht, wird die Datei nur für diese Version genommen (→ beim nächsten Update wieder geladen statt mitbenutzt).
    let ist = soll ? await pruefsumme(antwort) : null;
    if (soll && ist !== soll) {
      const nochmal = await netz(url + (url.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(version), { cache: 'reload' }).catch(() => null);
      if (nochmal && nochmal.ok) { antwort = nochmal; ist = await pruefsumme(antwort); }
    }
    const passt = soll && ist === soll;
    // ab 0.54.0 (Stabilitäts-Update): Code mit falscher Prüfsumme (CDN liefert kurz nach dem Veröffentlichen noch die alte
    // Datei) wird nicht mehr sofort genommen – sonst liefen alte und neue Dateien gemischt, bis zur nächsten Version.
    // Die alte Version bleibt, der nächste Versuch (Öffnen der App, alle 5 min) lädt neu. Erst ab dem
    // STRENG_VERSUCHE+1-ten Versuch gilt wieder die alte, nachsichtige Regel (damit ein Update nie für immer hängt).
    // ab 1.13.0: gezählt werden nur Versuche, die wirklich an einer Prüfsumme gescheitert sind (vorher jeder Ladeversuch,
    // auch Netzabbrüche – der Schutz war dann nach 3 Funklöchern weg).
    if (soll && ist && !passt && !fehlenErlaubt(datei) && versuch <= STRENG_VERSUCHE) {
      await versuchMerken(version, versuch);
      throw new Error(`${datei}: Prüfsumme passt nicht`);
    }
    const ort = passt ? 'p=' + soll : eigen;
    await inhalt.put(inhaltName(name, ort), antwort);
    e[name] = ort;
  });
  await listeSchreiben(version, e);
  // ab 0.89.0: gibt es schon eine Version, nur als „bereit“ merken (umgeschaltet wird beim nächsten Öffnen)
  const aktuell = await aktuelleVersion();
  const bereitVorher = await bereiteVersion();
  if (aktuell) await (await caches.open(META)).put('bereit', new Response(version));
  else await versionMerken(version);
  if (bereitVorher && bereitVorher !== version) listen.delete(bereitVorher);
  // alte Versionen aufräumen (ab 0.35.2 nur eigene Speicher; ab 0.89.0 bleibt die laufende Version bis zum Umschalten)
  await aufraeumen(true);
}

// ab 0.54.0: der wievielte Versuch, diese Version zu laden? (im Meta-Speicher; neue Version → wieder 1)
// ab 1.13.0: zählt nur an einer Prüfsumme gescheiterte Versuche (versuchMerken), nicht jeden Ladeversuch.
async function versuchLesen(version) {
  try {
    const eintrag = await (await caches.open(META)).match('versuch');
    const alt = eintrag ? JSON.parse(await eintrag.text()) : null;
    return alt && alt.version === version && Number.isFinite(alt.n) ? alt.n + 1 : 1;
  } catch {
    return STRENG_VERSUCHE + 1; // Zähler geht nicht → nachsichtig wie bisher
  }
}
async function versuchMerken(version, n) {
  try { await (await caches.open(META)).put('versuch', new Response(JSON.stringify({ version, n }))); } catch { /* Meta-Speicher voll/gesperrt: Versuch wird nicht mitgezählt, das Laden läuft weiter */ }
}

// Erste 16 Hex-Zeichen von SHA-256 (wie werkzeuge/dateiliste.mjs); ohne crypto.subtle → null (dann nie „gut“)
async function pruefsumme(antwort) {
  try {
    const roh = await crypto.subtle.digest('SHA-256', await antwort.clone().arrayBuffer());
    return [...new Uint8Array(roh)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  } catch { return null; }
}

// ab 1.20.5 (iPhone-Abstürze, Messung Lukas 21.12.2026: alte Homebildschirm-App mit 1047 Dateien im alten Speicher stürzt beim
// Karten-Öffnen ab, frisch angelegte App und Safari-Tab nicht): Zeigt die Liste einer Version noch auf einen alten Speicher
// „idlechurch-<version>“ (Einträge „alt=…“, Umstieg 1.12.2) oder gibt es gar keine Liste (Service Worker vor 1.12.2), wird
// die Version einmal komplett frisch aus dem Netz in den Inhalts-Speicher geladen. Danach räumt aufraeumen() den alten weg.
async function hatAltes(version) {
  try {
    const liste = await listeLesen(version);
    if (!liste) return (await caches.keys()).includes(PRAEFIX + version);
    return Object.values(liste.e).some((ort) => !!altVon(ort));
  } catch { return false; }
}

// ab 0.35.2: Bilder dürfen fehlen (Platzhalter), Code nicht
function fehlenErlaubt(datei) {
  return /^(assets|icons)\//.test(datei);
}

// ab 0.35.2: nur eigene Speicher anfassen (META bleibt immer)
function eigenerSpeicher(n) {
  return n.startsWith(PRAEFIX) && n !== META && n !== INHALT;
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
        // ab 1.20.5: hängt die laufende Version noch an einem alten Speicher, alles einmal frisch laden (gilt ab dem nächsten Öffnen)
        if (await hatAltes(neu)) { await versionLaden(neu).catch(() => {}); }
        return false;
      }
      if (neu === bereit && await versionDa(bereit) && !(await hatAltes(bereit))) return true; // ab 0.89.0: liegt schon bereit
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
    await aufraeumen(false).catch(() => {}); // ab 1.12.2: Inhalts-Speicher bleibt (ein Laden kann gerade laufen)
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
  e.respondWith(anfrage.mode === 'navigate' ? umschalten().catch(() => {}).then(() => antworten(anfrage, url)) : antworten(anfrage, url));
  // ab 0.35.2: beim Öffnen der App selbst nach einem Update suchen (auch wenn die Seite danach abstürzt).
  // Erst nach NAVIGATE_WARTEN_MS, damit die Seite ihre Dateien sicher noch aus der alten Version bekommt.
  if (anfrage.mode === 'navigate') {
    e.waitUntil(new Promise((r) => setTimeout(r, NAVIGATE_WARTEN_MS)).then(aktualisieren).catch(() => {}));
  }
});

async function antworten(anfrage, url) {
  // ab 1.13.0 (Stabilitäts-Check): wirft der Speicher (iOS räumt ihn ab, Speicherfehler), direkt ins Netz statt die
  // Anfrage scheitern zu lassen – sonst bliebe die Seite weiß, bis die App neu installiert wird.
  let version = null;
  let liste = null;
  try { version = await aktuelleVersion(); liste = await listeLesen(version); } catch { return fetch(anfrage).catch(() => Response.error()); }
  if (!liste) return antwortenAlt(anfrage, url, version); // Version noch von einem Service Worker vor 1.12.2
  const name = anfrage.mode === 'navigate' ? pfadname('./') : url.pathname;
  const ort = liste.e[name];
  if (ort === null) return new Response('', { status: 404, statusText: 'Not Found' });
  if (ort) {
    try {
      const alt = altVon(ort);
      const gespeichert = alt
        ? await (await caches.open(PRAEFIX + alt)).match(self.location.origin + name)
        : await (await caches.open(INHALT)).match(inhaltName(name, ort));
      if (gespeichert && !gespeichert.headers.get(FEHLT)) return gespeichert;
    } catch { /* weiter mit dem Netz */ }
  }
  try {
    const antwort = await fetch(anfrage);
    // ab 0.22.1: nur normale Antworten der eigenen Seite speichern (keine Umleitungen/fremden Inhalte)
    try { // ab 1.13.0: Merken darf scheitern, die Antwort aus dem Netz kommt trotzdem an
      if (antwort.ok && antwort.type === 'basic' && !antwort.redirected) {
        const eigen = 'v=' + version;
        await (await caches.open(INHALT)).put(inhaltName(name, eigen), antwort.clone());
        await listeErgaenzen(version, name, eigen);
      // ab 0.40.3: nur fehlende Bilder merken – ein 404 bei Code (z. B. kurz nach dem Veröffentlichen) nicht bis zur nächsten Version festhalten
      } else if (antwort.status === 404 && ort !== false && fehlenErlaubt(name.slice(new URL(self.registration.scope).pathname.length))) {
        await listeErgaenzen(version, name, null);
      }
    } catch { /* nicht gemerkt */ }
    return antwort;
  } catch {
    return Response.error();
  }
}

// Bis zum ersten Update nach 1.12.2: die laufende Version liegt noch im alten Speicher „idlechurch-<version>“
async function antwortenAlt(anfrage, url, version) {
  const schluessel = anfrage.mode === 'navigate' ? pfad('./') : url.origin + url.pathname;
  let speicher = null;
  try { // ab 1.13.0 (Stabilitäts-Check): Speicherfehler → weiter mit dem Netz
    speicher = version && (await caches.keys()).includes(PRAEFIX + version) ? await caches.open(PRAEFIX + version) : null;
    const gespeichert = speicher ? await speicher.match(schluessel) : null;
    if (gespeichert) {
      if (gespeichert.headers.get(FEHLT)) return new Response('', { status: 404, statusText: 'Not Found' });
      return gespeichert;
    }
  } catch { speicher = null; }
  try {
    const antwort = await fetch(anfrage);
    if (speicher) {
      try {
        // ab 0.22.1: nur normale Antworten der eigenen Seite speichern (keine Umleitungen/fremden Inhalte)
        if (antwort.ok && antwort.type === 'basic' && !antwort.redirected) await speicher.put(schluessel, antwort.clone());
        // ab 0.40.3: nur fehlende Bilder merken – ein 404 bei Code (z. B. kurz nach dem Veröffentlichen) nicht bis zur nächsten Version festhalten
        else if (antwort.status === 404 && fehlenErlaubt(url.pathname.slice(new URL(self.registration.scope).pathname.length))) await speicher.put(schluessel, new Response('', { headers: { [FEHLT]: '1' } }));
      } catch { /* nicht gemerkt */ }
    }
    return antwort;
  } catch {
    try { if (anfrage.mode === 'navigate' && speicher) return (await speicher.match(pfad('./'))) || Response.error(); } catch { /* unten */ }
    return Response.error();
  }
}
