// ANSICHT: Legendäre Karten kippen beim Berühren leicht in 3D (ab 0.53.0, Wunsch Lukas „krass animiert“).
// Setzt --kx/--ky (−1 … 1) auf der großen Karte; Aussehen in design/elemente-07b-legendaer.css (Kippen + Holo wandert mit).
// Ein Zuhörer für alle Karten. Bei „Bewegung reduzieren“ nichts.
const AUSWAHL = '.tcg-karte.selten-legendaer, .ib-karte.da';
let aktiv = null;

function setzen(karte, x, y) {
  karte.style.setProperty('--kx', x.toFixed(3));
  karte.style.setProperty('--ky', y.toFixed(3));
}

function zuruecksetzen() {
  if (aktiv) setzen(aktiv, 0, 0);
  aktiv = null;
}

export function kippenStarten() {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const karte = e.target.closest?.(AUSWAHL);
    if (karte !== aktiv) zuruecksetzen();
    if (!karte) return;
    aktiv = karte;
    const r = karte.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    setzen(karte, x, y);
  }, { passive: true });
  for (const art of ['pointerup', 'pointercancel', 'pointerleave']) document.addEventListener(art, zuruecksetzen, { passive: true });
}
