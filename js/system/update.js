// ARCHITEKTUR: automatische Updates für die Homebildschirm-App.
//  1. meldet den Service Worker an (er hält alle Dateien einer Version bereit, siehe sw.js)
//  2. fragt beim Start und beim Zurückholen der App nach einem Update. Der Service Worker lädt
//     eine neue Version komplett herunter; danach wird gespeichert und neu geladen.
// Ohne Service Worker (Vorschau, erster Start) wird wie bisher version.json verglichen.
// Keine Texte, kein Design. In der Vorschau läuft das Spiel einfach normal.
// Ab 0.35.2 (Aufräum-Analyse, Bugs B1/B4):
//  - Beim Laden der Seite wird gemerkt, mit welcher Version sie läuft (aus dem Speicher des Service Workers). Hat der
//    Service Worker später auf eine andere Version umgeschaltet (z. B. weil das Laden länger als 60 s dauerte), wird
//    neu geladen. Vorher lief dann alter Code mit neuen Dateien weiter, und die Update-Meldung kam zu früh.
//  - Die Update-Meldung gilt der Version, die wirklich läuft, nicht der im Netz.
//  - notfallUpdate(): js/start.js ruft es, wenn main.js/event.js beim Start abstürzt. Dann wird trotzdem nach einem
//    Update gesucht (vorher wurde die Suche erst am Ende von main.js eingerichtet → App blieb für immer kaputt).

const VERSIONS_DATEI = 'version.json';
// Ab 0.19.3 (Lukas: alle sollen eine Update-Benachrichtigung bekommen):
//  - GESEHEN merkt sich auf dem Gerät, welche Version zuletzt lief. Läuft eine neuere (nach dem automatischen
//    Neuladen), meldet updatesEinrichten das über beiNeuerVersion(version) – aber nur, wenn es schon einen
//    Spielstand gab (neue Spieler bekommen keine Update-Meldung beim ersten Start).
//  - Läuft die App lange im Vordergrund, wird zusätzlich alle PRUEF_ABSTAND_MS nach einem Update gefragt.
const GESEHEN = 'idlechurch_version_gesehen';
const PRUEF_ABSTAND_MS = 5 * 60 * 1000;
const SW_WARTEN_MS = 8000; // ab 0.60.0: so lange höchstens auf das load-Ereignis warten, dann Service Worker trotzdem anmelden
// Vor main.js ausgewertet (Module laufen vor dem Code, der sie importiert): gab es schon einen Spielstand?
const hatteSpielstand = (() => { try { return !!localStorage.getItem('idlechurch_dauerhaft'); } catch { return false; } })();
const META = 'idlechurch-meta'; // wie in sw.js: dort steht, welche Version gerade gilt
let meldeNeu = null;
let geladeneVersion = null;
let eingerichtet = false;
let pruefungLaeuft = false;
let neueVersionBereit = false; // geladen, aber die App war gerade weg: beim nächsten Zurückholen neu laden
// ab 0.36.0 (Aufräum-Analyse B6): Neuladen nur, wenn darfNeuladen() ja sagt (main.js: kein Fenster offen). Sonst wird
// alle FREIGABE_PRUEFEN_MS nachgesehen. Vorher gingen Login-Code, Feedback-Text oder die Prestige-Animation verloren.
let darfNeuladen = () => true;
const FREIGABE_PRUEFEN_MS = 2000;
let freigabeTimer = null;
function neuladen(vorNeuladen) {
  if (document.hidden) return false;
  if (!darfNeuladen()) {
    if (!freigabeTimer) {
      freigabeTimer = setInterval(() => {
        if (document.hidden || !darfNeuladen()) return;
        clearInterval(freigabeTimer); freigabeTimer = null;
        vorNeuladen(); location.reload();
      }, FREIGABE_PRUEFEN_MS);
    }
    return false;
  }
  vorNeuladen();
  location.reload();
  return true;
}

// ab 0.22.0 (Wunsch Lukas: „Aktuelle Version“ oben bei den Neuigkeiten): die zuletzt gelesene Version aus version.json,
// ohne Hotfix-Zähler („0.22.0-1“ → „0.22.0“). null, solange sie noch nicht gelesen wurde (offline).
let bekannteVersion = null;
export function aktuelleVersion() {
  const v = laufendeVersion || bekannteVersion;
  return v ? v.replace(/-\d+$/, '') : null;
}

// ab 0.35.2: Version, die laut Service Worker gerade gilt (null ohne Service Worker oder ohne Speicher)
async function swVersion() {
  try {
    if (!globalThis.caches || !(navigator.serviceWorker && navigator.serviceWorker.controller)) return null;
    const eintrag = await (await caches.open(META)).match('aktuell');
    return eintrag ? await eintrag.text() : null;
  } catch {
    return null;
  }
}
// Version, mit der diese Seite geladen wurde. Wird beim Laden des Moduls gelesen (js/start.js lädt es als Erstes),
// bevor der Service Worker im Hintergrund umschalten kann.
let laufendeVersion = null;
const startVersion = swVersion().then((v) => { laufendeVersion = v; return v; });

async function versionHolen() {
  try {
    // ab 0.40.3 (Stabilitäts-Check): höchstens 8 s warten (vorher im Funkloch bis ~60 s ohne Update-Prüfung)
    const abbruch = typeof AbortController === 'function' ? new AbortController() : null;
    const uhr = abbruch && setTimeout(() => abbruch.abort(), 8000);
    const antwort = await fetch(`${VERSIONS_DATEI}?t=${Date.now()}`, { cache: 'no-store', signal: abbruch?.signal }).finally(() => clearTimeout(uhr));
    if (!antwort.ok) return null;
    const daten = await antwort.json();
    if (typeof daten.version !== 'string') return null;
    bekannteVersion = daten.version;
    return daten.version;
  } catch {
    return null;
  }
}

// Fragt den aktiven Service Worker. Antwort: true (neue Version ist geladen), false (nicht neu, Fehler oder
// Zeit abgelaufen), oder null (kein Service Worker – dann wird version.json verglichen).
// Ab 0.35.2: Zeitablauf/Fehler zählen als false, nicht mehr als „kein Service Worker“ (sonst wurde geladeneVersion auf die
// neue Version gesetzt und die Seite lud nie neu).
function swFragen() {
  const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (!sw) return Promise.resolve(null);
  return new Promise((fertig) => {
    const kanal = new MessageChannel();
    // ab 0.35.2: Kanal danach schließen (sonst blieb pro Prüfung ein offener Port übrig)
    const ende = (wert) => { clearTimeout(zeit); kanal.port1.onmessage = null; kanal.port1.close(); fertig(wert); };
    const zeit = setTimeout(() => ende(false), 60000);
    kanal.port1.onmessage = (e) => ende(!!(e.data && e.data.neu && !e.data.fehler));
    // ab 0.54.0: wirft postMessage (Service Worker wurde gerade ersetzt), zählt das als „nicht neu“ statt als unbehandelter Fehler
    try { sw.postMessage({ art: 'aktualisieren' }, [kanal.port2]); } catch { ende(false); }
  });
}

// ab 0.35.2: Hat der Service Worker seit dem Laden dieser Seite auf eine andere Version umgeschaltet?
async function versionGewechselt() {
  const start = await startVersion;
  if (!start) return false;
  const jetzt = await swVersion();
  return !!jetzt && jetzt !== start;
}

async function pruefen(vorNeuladen) {
  if (pruefungLaeuft) return;
  pruefungLaeuft = true;
  try {
    const sw = await swFragen();
    let neu = sw === true || (sw === false && await versionGewechselt());
    if (sw === null) {
      // ohne Service Worker: version.json vergleichen
      const v = await versionHolen();
      if (!geladeneVersion) geladeneVersion = v;
      neu = !!(v && geladeneVersion && v !== geladeneVersion);
    }
    if (neu) neueVersionBereit = true;
    if (neueVersionBereit && !document.hidden) {
      neuladen(vorNeuladen);
      return;
    }
    if (!neueVersionBereit) await gesehenPruefen();
  } finally {
    pruefungLaeuft = false;
  }
}

let gemeldet = null; // ab 0.38.0: Version, deren Meldung in dieser Seite schon offen ist (nicht doppelt zeigen)
// Läuft die aktuelle Version zum ersten Mal auf diesem Gerät? Dann melden und nach „OK“ merken.
async function gesehenPruefen() {
  // ab 0.35.2: die Version, die wirklich läuft (mit Service Worker aus seinem Speicher), sonst version.json
  const v = (await startVersion) || await versionHolen();
  if (!v) return; // offline: beim nächsten Mal
  let alt = null;
  try { alt = localStorage.getItem(GESEHEN); } catch { return; }
  if (alt === v || gemeldet === v) return;
  const merken = () => { try { localStorage.setItem(GESEHEN, v); } catch { /* egal */ } };
  // ab 0.38.0 (Lukas bekam die Meldung zu 0.37.0 nicht): erst nach „OK“ als gesehen merken. Vorher wurde schon beim
  // Anzeigen gemerkt – lud die App gleich danach neu (zweites Update, App beendet, weggewischt), kam die Meldung nie.
  if ((alt || hatteSpielstand) && meldeNeu) { gemeldet = v; meldeNeu(v, merken); } else merken();
}

// ab 0.40.1 (Wunsch Lukas): großes Fenster „Neuigkeiten“ nur, wenn Lukas eine Meldung freigibt (id in
// js/inhalte/texte/neuigkeiten.js → TEXTE.neuigkeitenMeldung). Pro Gerät genau einmal, unabhängig von der Version.
// Neue Spieler (noch kein Spielstand) bekommen sie nicht, sie wird nur gemerkt.
const NEUIGKEITEN_GESEHEN = 'idlechurch_neuigkeiten_gesehen';
export function neuigkeitenPruefen(id, zeigen) {
  if (!id || typeof zeigen !== 'function') return;
  let gesehen = null;
  try { gesehen = localStorage.getItem(NEUIGKEITEN_GESEHEN); } catch { return; }
  if (gesehen === id) return;
  const merken = () => { try { localStorage.setItem(NEUIGKEITEN_GESEHEN, id); } catch { /* egal */ } };
  if (hatteSpielstand) zeigen(merken); else merken();
}

export async function updatesEinrichten(vorNeuladen, beiNeuerVersion = null, freigabe = null) {
  if (eingerichtet) return; // ab 0.35.2: nur einmal (Notfall und normaler Start können sich treffen)
  eingerichtet = true;
  if (typeof freigabe === 'function') darfNeuladen = () => { try { return freigabe() !== false; } catch { return true; } };
  meldeNeu = beiNeuerVersion;
  versionHolen(); // ab 0.22.0: Version für die Anzeige in den Neuigkeiten merken
  // ab 0.60.0 (Startzeit): Service Worker erst nach dem Laden der Seite anmelden (höchstens SW_WARTEN_MS warten). Beim ersten
  // Besuch lädt er sonst alle ~300 Dateien gleichzeitig mit den Bildern des Starts (langsames Netz: Ladebildschirm länger).
  await new Promise((weiter) => {
    const laedt = document.readyState === 'loading' || document.readyState === 'interactive';
    if (!laedt || typeof window.addEventListener !== 'function') return weiter();
    window.addEventListener('load', () => weiter(), { once: true });
    setTimeout(weiter, SW_WARTEN_MS);
  });
  try {
    if ('serviceWorker' in navigator && window.isSecureContext) {
      await navigator.serviceWorker.register('sw.js');
    }
  } catch {
    // Service Worker nicht erlaubt (z. B. Vorschau): ohne weiter
  }

  // Merken, welche Version gerade läuft (für den Vergleich ohne Service Worker)
  if (!(navigator.serviceWorker && navigator.serviceWorker.controller)) geladeneVersion = await versionHolen();

  // Reihenfolge beim Zurückholen: main.js holt zuerst die verpasste Zeit nach (eigener
  // visibilitychange, früher angemeldet), danach wird hier nach einem Update gefragt.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) pruefen(vorNeuladen);
  });
  pruefen(vorNeuladen);
  setInterval(() => { if (!document.hidden) pruefen(vorNeuladen); }, PRUEF_ABSTAND_MS); // ab 0.19.3
}

// ab 0.35.2: Der Start (main.js/event.js) ist abgestürzt. Trotzdem nach Updates suchen und bei einer neuen Version neu
// laden – ohne zu speichern (der Spielstand ist evtl. nur halb geladen) und ohne Update-Meldung.
export function notfallUpdate() {
  return updatesEinrichten(() => {}, null);
}
