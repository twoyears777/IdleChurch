// ANSICHT: Diagnose-Schalter für die iPhone-Abstürze (ab 1.20.3, Go Lukas 21.12.2026 – vorübergehend, fliegt wieder raus).
// Setzt nur Klassen am body; was sie abschalten, steht in design/elemente-15-animationen.css (Abschnitt „Diagnose“).
// Die Schalter kommen evtl. erst kurz nach dem Start vom Server → jede Sekunde nachsehen.
import { schalterAn } from '../logik/schalter.js';

export function diagnoseEinrichten() {
  const setzen = () => {
    document.body.classList.toggle('diag-still', schalterAn('diagstill'));
    document.body.classList.toggle('diag-bilder', schalterAn('diagbilder'));
  };
  setzen();
  setInterval(() => { if (!document.hidden) setzen(); }, 1000); // ab 1.21.0: im Hintergrund nichts tun
}
