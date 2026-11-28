// ARCHITEKTUR: automatische Updates für die Homebildschirm-App.
//  1. meldet den Service Worker an (er hält alle Dateien einer Version bereit, siehe sw.js)
//  2. fragt beim Start und beim Zurückholen der App nach einem Update. Der Service Worker lädt
//     eine neue Version komplett herunter; danach wird gespeichert und neu geladen.
// Ohne Service Worker (Vorschau, erster Start) wird wie bisher version.json verglichen.
// Keine Texte, kein Design. In der Vorschau läuft das Spiel einfach normal.

const VERSIONS_DATEI = 'version.json';
let geladeneVersion = null;
let pruefungLaeuft = false;
let neueVersionBereit = false; // geladen, aber die App war gerade weg: beim nächsten Zurückholen neu laden

async function versionHolen() {
  try {
    const antwort = await fetch(`${VERSIONS_DATEI}?t=${Date.now()}`, { cache: 'no-store' });
    if (!antwort.ok) return null;
    const daten = await antwort.json();
    return typeof daten.version === 'string' ? daten.version : null;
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
    }
  } finally {
    pruefungLaeuft = false;
  }
}

export async function updatesEinrichten(vorNeuladen) {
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
}
