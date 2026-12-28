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
// Ab 0.89.0 (Wunsch Lukas): kein Neuladen mehr mitten im Spiel und keine Meldung „Spiel aktualisiert“ mehr. Die Suche
//   (Start, Zurückholen, alle 5 min) lässt den Service Worker die neue Version nur vorbereiten; sie gilt ab dem nächsten
//   Öffnen der App (Ladebildschirm). Zusätzlich: War die App mindestens HINTERGRUND_NEULADEN_MS weg und liegt ein Update
//   bereit, startet sie beim Zurückholen neu (fühlt sich an wie neu öffnen). Ausnahme notfallUpdate(): sofort neu laden.
import { merken } from '../logik/ablage.js';

const VERSIONS_DATEI = 'version.json';
// Ab 0.19.3: Läuft die App lange im Vordergrund, wird zusätzlich alle PRUEF_ABSTAND_MS nach einem Update gefragt.
const PRUEF_ABSTAND_MS = 5 * 60 * 1000;
const HINTERGRUND_NEULADEN_MS = 30 * 60 * 1000; // ab 0.89.0 (Lukas, Variante b): so lange weg → beim Zurückholen neu starten
const SW_WARTEN_MS = 8000; // ab 0.60.0: so lange höchstens auf das load-Ereignis warten, dann Service Worker trotzdem anmelden
// Vor main.js ausgewertet (Module laufen vor dem Code, der sie importiert): gab es schon einen Spielstand?
const hatteSpielstand = (() => { try { return !!localStorage.getItem('idlechurch_dauerhaft'); } catch { return false; } })();
const META = 'idlechurch-meta'; // wie in sw.js: dort steht, welche Version gerade gilt bzw. bereitliegt
let geladeneVersion = null;
let eingerichtet = false;
let pruefungLaeuft = false;
let neueVersionBereit = false; // ab 0.89.0: geladen bzw. im Netz neu – gilt beim nächsten Öffnen
let sofortNeuladen = false; // ab 0.89.0: nur notfallUpdate() lädt bei neuer Version gleich neu
// ab 0.36.0 (B6): darfNeuladen() (main.js: kein Fenster offen). Ab 0.89.0 beim Weggehen geprüft: war da z. B. ein
// Login-Code oder Feedback-Text offen, wird beim Zurückholen nicht neu gestartet.
let darfNeuladen = () => true;
let wegSeit = null;
let freiBeimWeggehen = true;
function neuladen(vorNeuladen) {
  if (document.hidden) return false;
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
    if (neueVersionBereit && sofortNeuladen) neuladen(vorNeuladen);
  } finally {
    pruefungLaeuft = false;
  }
}

// ab 0.89.0: liegt eine neue Version bereit (Service Worker hat sie vorbereitet oder schon umgeschaltet)?
async function bereitLiegt() {
  if (neueVersionBereit) return true;
  try {
    if (globalThis.caches && navigator.serviceWorker && navigator.serviceWorker.controller
      && await (await caches.open(META)).match('bereit')) return true;
  } catch { /* weiter */ }
  return versionGewechselt();
}

// ab 0.40.1 (Wunsch Lukas): großes Fenster „Neuigkeiten“ nur, wenn Lukas eine Meldung freigibt (id in
// js/inhalte/texte/neuigkeiten.js → TEXTE.neuigkeitenMeldung). Pro Gerät genau einmal, unabhängig von der Version.
// Neue Spieler (noch kein Spielstand) bekommen sie nicht, sie wird nur gemerkt.
const NEUIGKEITEN_GESEHEN = 'idlechurch_neuigkeiten_gesehen';
// ab 1.4.2: schluessel = eigener Merker (Charakter-Meldung 'idlechurch_charaktermeldung_gesehen'), damit sie die Neuigkeiten nicht verdrängt
export function neuigkeitenPruefen(id, zeigen, schluessel = NEUIGKEITEN_GESEHEN) {
  if (!id || typeof zeigen !== 'function') return;
  let gesehen = null;
  try { gesehen = localStorage.getItem(schluessel); } catch { return; }
  if (gesehen === id) return;
  const abhaken = () => merken(schluessel, id);
  if (hatteSpielstand) zeigen(abhaken); else abhaken();
}

export async function updatesEinrichten(vorNeuladen, freigabe = null) {
  if (eingerichtet) return; // ab 0.35.2: nur einmal (Notfall und normaler Start können sich treffen)
  eingerichtet = true;
  if (typeof freigabe === 'function') darfNeuladen = () => { try { return freigabe() !== false; } catch { return true; } };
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
  // ab 0.89.0: lange weg und Update bereit → neu starten (vorNeuladen speichert und merkt eine offene Meldung), sonst
  // nur im Hintergrund vorbereiten lassen.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { wegSeit = Date.now(); freiBeimWeggehen = darfNeuladen(); return; }
    const lange = wegSeit !== null && Date.now() - wegSeit >= HINTERGRUND_NEULADEN_MS && freiBeimWeggehen;
    wegSeit = null;
    if (lange && await bereitLiegt() && neuladen(vorNeuladen)) return;
    pruefen(vorNeuladen);
  });
  pruefen(vorNeuladen);
  setInterval(() => { if (!document.hidden) pruefen(vorNeuladen); }, PRUEF_ABSTAND_MS); // ab 0.19.3
}

// ab 1.29.0: „Es gibt eine neue Version – Neu laden“ in DESERT (der Spielserver ist schon neuer): erst fertig laden lassen, höchstens NEU_WARTEN_MS.
// Vorher lud die Seite sofort neu, noch mit der alten Version, und derselbe Hinweis kam wieder.
const NEU_WARTEN_MS = 25000;
export async function neuesteLaden() {
  await Promise.race([swFragen(), new Promise((weiter) => { setTimeout(weiter, NEU_WARTEN_MS); })]);
  location.reload();
}

// ab 0.35.2: Der Start (main.js/event.js) ist abgestürzt. Trotzdem nach Updates suchen und bei einer neuen Version neu
// laden – ohne zu speichern (der Spielstand ist evtl. nur halb geladen) und ohne Update-Meldung.
export function notfallUpdate() {
  if (!eingerichtet) sofortNeuladen = true;
  return updatesEinrichten(() => {});
}
