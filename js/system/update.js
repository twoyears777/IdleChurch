// ARCHITEKTUR: automatische Updates für die Homebildschirm-App.
//  1. meldet den Service Worker an (holt online immer die neuesten Dateien)
//  2. prüft beim Zurückholen der App version.json; ist sie neu, wird gespeichert und neu geladen
// Keine Texte, kein Design. In der Vorschau (ohne Service Worker) läuft das Spiel einfach normal.

const VERSIONS_DATEI = 'version.json';
let geladeneVersion = null;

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

export async function updatesEinrichten(vorNeuladen) {
  try {
    if ('serviceWorker' in navigator && window.isSecureContext) {
      await navigator.serviceWorker.register('sw.js');
    }
  } catch {
    // Service Worker nicht erlaubt (z. B. Vorschau): ohne weiter
  }

  geladeneVersion = await versionHolen();

  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !geladeneVersion) return;
    const neu = await versionHolen();
    if (neu && neu !== geladeneVersion) {
      vorNeuladen();
      location.reload();
    }
  });
}
