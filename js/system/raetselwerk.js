// SYSTEM: Web Worker fürs Jünger-Rätsel (ab 1.17.0, Performance-Update B5, Go Lukas). Erzeugt ein Rätsel abseits des
// Hauptthreads (9×9 mit Stufe dauert auf dem iPhone bis ~0,5 s – vorher ruckelte dabei das Spiel). Gestartet von
// js/system/raetselhelfer.js; Anfrage { n, saat, stufe } → Antwort { n, saat, stufe, ergebnis } oder { fehler }.
import { raetselErzeugen } from '../logik/raetsel.js';

self.onmessage = (e) => {
  const { n, saat, stufe } = e.data || {};
  try { self.postMessage({ n, saat, stufe, ergebnis: raetselErzeugen(n, saat, stufe) }); } catch (f) { self.postMessage({ n, saat, stufe, fehler: String(f) }); }
};
