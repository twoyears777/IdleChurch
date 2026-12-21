// SYSTEM: Rätsel vorab im Web Worker erzeugen (ab 1.17.0, Performance-Update B5, Go Lukas). Ergebnis landet im
// Zwischenspeicher von js/logik/raetsel.js (raetselMerken) – aktuellesRaetsel() findet es dann sofort.
// Kein Worker möglich (alte Browser ohne Modul-Worker) oder Fehler: wie vorher im Hauptthread, kurz verzögert.
import { raetselWerte, raetselBereit, raetselMerken, aktuellesRaetsel } from '../logik/raetsel.js';

let laeuft = null; // Schlüssel der Anfrage, die gerade rechnet

function imHauptthread(zustand) {
  setTimeout(() => { try { aktuellesRaetsel(zustand); } catch { /* wird beim Öffnen nochmal versucht */ } }, 600);
}

export function raetselVorbereiten(zustand) {
  let w;
  try { w = raetselWerte(zustand); } catch { return; }
  if (raetselBereit(w)) return;
  const schluessel = `${w.n}:${w.saat}:${w.stufe}`;
  if (laeuft === schluessel) return;
  let werk;
  try {
    if (typeof Worker === 'undefined') throw new Error('kein Worker');
    werk = new Worker(new URL('./raetselwerk.js', import.meta.url), { type: 'module' });
  } catch { imHauptthread(zustand); return; }
  laeuft = schluessel;
  const fertig = () => { laeuft = null; werk.terminate(); }; // Worker gleich wieder beenden (Speicher)
  werk.onmessage = (e) => {
    fertig();
    if (e.data?.ergebnis) raetselMerken(w, e.data.ergebnis); else imHauptthread(zustand);
  };
  werk.onerror = () => { fertig(); imHauptthread(zustand); };
  werk.postMessage(w);
}
