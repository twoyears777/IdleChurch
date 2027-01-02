// ANSICHT: Zwischen den großen Karten wischen (ab 1.46.0, Wunsch eines Spielers, Feedback #32; Go Lukas 02.01.2027, ohne Pfeile).
// Nur wenn die Karte aus der Sammlung geöffnet wurde: Reihenfolge = genau die Kacheln, die dort gerade zu sehen waren.
// Der Finger schiebt die Karte zur Seite; weit oder schnell genug → nächste/vorige Karte, sonst federt sie zurück.
// Nach unten ziehen (ziehen.js) bleibt, wie es ist. Werte: design/aussehen.js → BLAETTERN.
import { BLAETTERN } from '../../../design/aussehen.js';

// Nachbar in der Liste (Kennungen): richtung 1 = nächste, -1 = vorige. Am Anfang/Ende und bei unbekannter Karte null.
export function blaetterNachbar(liste, id, richtung) {
  const i = Array.isArray(liste) ? liste.indexOf(id) : -1;
  return i < 0 ? null : liste[i + richtung] ?? null;
}

// Loslassen: 1 = nächste Karte, -1 = vorige, 0 = zurückfedern
export function blaetterRichtung(dx, dauerMs, breite) {
  const weit = Math.abs(dx) > breite * BLAETTERN.anteil;
  const schnell = Math.abs(dx) > BLAETTERN.wischMinPx && Math.abs(dx) / Math.max(1, dauerMs) > BLAETTERN.wischTempo;
  return weit || schnell ? (dx < 0 ? 1 : -1) : 0;
}

// Beginnt die Bewegung am Bildschirmrand, gehört sie der Zurück-Geste des Handys
export function amRand(x, breite) { return x < BLAETTERN.randPx || x > breite - BLAETTERN.randPx; }

// Kacheln der Sammlung in der sichtbaren Reihenfolge → Kennungen
export function albumReihenfolge(blatt, art) {
  const feld = art === 'ministry' ? 'karteMinistry' : 'karteCharakter';
  const wahl = art === 'ministry' ? '[data-karte-ministry]' : '[data-karte-charakter]';
  return [...new Set([...blatt.querySelectorAll(wahl)].map((k) => k.dataset[feld]))];
}

const ruhig = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// wartet kurz, bis die Bilder der Karte fertig sind (sonst rutscht ein leerer Rahmen herein)
export function bilderBereit(blatt) {
  const bilder = [...(karteIn(blatt)?.querySelectorAll('img') || [])].map((b) => b.decode?.().catch(() => {}));
  return Promise.race([Promise.all(bilder), new Promise((ok) => setTimeout(ok, BLAETTERN.bilderMs))]);
}

const karteIn = (blatt) => blatt.querySelector('.tcg-karte');

// nachbar(richtung) → Kennung oder null, zeigen(kennung) tauscht den Inhalt des Fensters
export function blaetternStarten(blatt, { nachbar, zeigen }) {
  let start = null; // { x, y, zeit }
  let dx = 0;
  let wischt = false;
  let laeuft = false;

  const schieben = (px) => { const k = karteIn(blatt); if (k) k.style.translate = px ? `${px}px 0` : ''; };
  const gleiten = async (von, bis, ms) => {
    schieben(bis); // Endstand sofort setzen, die Animation liegt darüber
    const k = karteIn(blatt);
    if (!k?.animate || ruhig()) return;
    try { await k.animate([{ translate: `${von}px 0` }, { translate: `${bis}px 0` }], { duration: ms, easing: 'ease-out' }).finished; }
    catch { /* Karte inzwischen weg */ }
  };

  const wechseln = async (richtung, von) => {
    const ziel = nachbar(richtung);
    if (ziel === null) { await gleiten(von, 0, BLAETTERN.zurueckMs); return; }
    laeuft = true;
    try {
      const weg = blatt.clientWidth * richtung;
      await gleiten(von, -weg, BLAETTERN.rausMs);
      if (!blatt.isConnected) return;
      const bereit = zeigen(ziel);
      schieben(weg);
      await bereit; // Bilder der neuen Karte (kurz, siehe BLAETTERN.bilderMs)
      await gleiten(weg, 0, BLAETTERN.reinMs);
    } finally { laeuft = false; }
  };

  blatt.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    start = !laeuft && e.touches.length === 1 && !amRand(t.clientX, window.innerWidth) ? { x: t.clientX, y: t.clientY, zeit: Date.now() } : null;
    if (wischt) schieben(0); // zweiter Finger dazu
    dx = 0;
    wischt = false;
  }, { passive: true });

  blatt.addEventListener('touchmove', (e) => {
    if (!start) return;
    const t = e.touches[0];
    dx = t.clientX - start.x;
    if (!wischt) {
      const dy = Math.abs(t.clientY - start.y);
      if (Math.abs(dx) < BLAETTERN.startPx && dy < BLAETTERN.startPx) return;
      if (Math.abs(dx) <= dy) { start = null; return; } // senkrecht: Scrollen oder Schließen
      wischt = true;
    }
    if (e.cancelable) e.preventDefault();
    if (nachbar(dx < 0 ? 1 : -1) === null) dx *= BLAETTERN.endeBremse; // letzte Karte: gibt nur ein Stück nach
    schieben(dx);
  }, { passive: false });

  const ende = (abbruch) => {
    if (!start || !wischt) { start = null; return; }
    const richtung = abbruch ? 0 : blaetterRichtung(dx, Date.now() - start.zeit, blatt.clientWidth);
    start = null;
    wischt = false;
    const von = dx;
    if (richtung) wechseln(richtung, von);
    else gleiten(von, 0, BLAETTERN.zurueckMs);
  };
  blatt.addEventListener('touchend', () => ende(false));
  blatt.addEventListener('touchcancel', () => ende(true));
}
