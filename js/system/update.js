// ARCHITEKTUR: automatische Updates für die Homebildschirm-App.
//  1. meldet den Service Worker an (er hält alle Dateien einer Version bereit, siehe sw.js)
//  2. fragt beim Start und beim Zurückholen der App nach einem Update. Der Service Worker lädt
//     eine neue Version komplett herunter; danach wird gespeichert und neu geladen.
// Ohne Service Worker (Vorschau, erster Start) wird wie bisher version.json verglichen.
// Keine Texte, kein Design. In der Vorschau läuft das Spiel einfach normal.

const VERSIONS_DATEI = 'version.json';
// Ab 0.19.3 (Lukas: alle sollen eine Update-Benachrichtigung bekommen):
//  - GESEHEN merkt sich auf dem Gerät, welche Version zuletzt lief. Läuft eine neuere (nach dem automatischen
//    Neuladen), meldet updatesEinrichten das über beiNeuerVersion(version) – aber nur, wenn es schon einen
//    Spielstand gab (neue Spieler bekommen keine Update-Meldung beim ersten Start).
//  - Läuft die App lange im Vordergrund, wird zusätzlich alle PRUEF_ABSTAND_MS nach einem Update gefragt.
const GESEHEN = 'idlechurch_version_gesehen';
const PRUEF_ABSTAND_MS = 5 * 60 * 1000;
// Vor main.js ausgewertet (Module laufen vor dem Code, der sie importiert): gab es schon einen Spielstand?
const hatteSpielstand = (() => { try { return !!localStorage.getItem('idlechurch_dauerhaft'); } catch { return false; } })();
let meldeNeu = null;
let geladeneVersion = null;
let pruefungLaeuft = false;
let neueVersionBereit = false; // geladen, aber die App war gerade weg: beim nächsten Zurückholen neu laden

// ab 0.22.0 (Wunsch Lukas: „Aktuelle Version“ oben bei den Neuigkeiten): die zuletzt gelesene Version aus version.json,
// ohne Hotfix-Zähler („0.22.0-1“ → „0.22.0“). null, solange sie noch nicht gelesen wurde (offline).
let bekannteVersion = null;
export function aktuelleVersion() {
  return bekannteVersion ? bekannteVersion.replace(/-\d+$/, '') : null;
}

async function versionHolen() {
  try {
    const antwort = await fetch(`${VERSIONS_DATEI}?t=${Date.now()}`, { cache: 'no-store' });
    if (!antwort.ok) return null;
    const daten = await antwort.json();
    if (typeof daten.version !== 'string') return null;
    bekannteVersion = daten.version;
    return daten.version;
  } catch {
    return null;
  }
}

// Fragt den aktiven Service Worker. Antwort: true (neue Version ist geladen), false, oder null (kein SW).
function swFragen() {
  const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (!sw) return Promise.resolve(null);
  return new Promise((fertig) => {
    const kanal = new MessageChannel();
    const zeit = setTimeout(() => fertig(null), 60000);
    kanal.port1.onmessage = (e) => { clearTimeout(zeit); fertig(e.data && e.data.fehler ? null : !!(e.data && e.data.neu)); };
    sw.postMessage({ art: 'aktualisieren' }, [kanal.port2]);
  });
}

async function pruefen(vorNeuladen) {
  if (pruefungLaeuft) return;
  pruefungLaeuft = true;
  try {
    const sw = await swFragen();
    let neu = sw === true;
    if (sw === null) {
      // ohne Service Worker: version.json vergleichen
      const v = await versionHolen();
      if (!geladeneVersion) geladeneVersion = v;
      neu = !!(v && geladeneVersion && v !== geladeneVersion);
    }
    if (neu) neueVersionBereit = true;
    if (neueVersionBereit && !document.hidden) {
      vorNeuladen();
      location.reload();
      return;
    }
    if (!neueVersionBereit) await gesehenPruefen();
  } finally {
    pruefungLaeuft = false;
  }
}

// Läuft die aktuelle Version zum ersten Mal auf diesem Gerät? Dann einmal melden und merken.
async function gesehenPruefen() {
  const v = await versionHolen();
  if (!v) return; // offline: beim nächsten Mal
  let alt = null;
  try { alt = localStorage.getItem(GESEHEN); } catch { return; }
  if (alt === v) return;
  try { localStorage.setItem(GESEHEN, v); } catch { /* egal */ }
  if ((alt || hatteSpielstand) && meldeNeu) meldeNeu(v);
}

export async function updatesEinrichten(vorNeuladen, beiNeuerVersion = null) {
  meldeNeu = beiNeuerVersion;
  versionHolen(); // ab 0.22.0: Version für die Anzeige in den Neuigkeiten merken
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
