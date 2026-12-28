// SYSTEM: Zurück-Taste (Android) und Randwisch im Match-Spiel (ab 1.29.0). Vorher war mitten in der Runde sofort alles weg.
// Ein eigener Eintrag im Verlauf fängt das Zurück ab. Er entsteht erst nach einer Berührung: Andere überspringt Chrome.
import { adresseWieder } from './matchnetz.js';

const MARKE = { idlechurchMatch: true };

// beiZurueck() → true = wir bleiben hier
export function zurueckTasteEinrichten(beiZurueck) {
  let da = !!globalThis.history?.state?.idlechurchMatch; // nach dem Neuladen steht er noch
  const halten = () => { if (da) return; try { history.pushState(MARKE, ''); da = true; } catch { /* im abgeschotteten Rahmen nicht erlaubt */ } };
  for (const art of ['pointerup', 'click']) window.addEventListener(art, halten, true);
  window.addEventListener('popstate', () => { if (!da) return; da = false; if (beiZurueck()) { halten(); adresseWieder(); } });
}
