// ANSICHT: Fenster nach unten ziehen (ab 0.42.0, Feedback Lukas). Steht ein Fenster (.blatt) oben am Anfang und man zieht
// nach unten, rutscht das ganze Fenster mit dem Finger mit – dahinter sieht man die Karte (vorher erschien leeres Holz,
// weil der Inhalt über den Rand federte). Weit genug gezogen (ZIEHEN.schliessenAnteil der Höhe oder schneller Wisch)
// geht es zu, sonst springt es zurück. Werte: design/aussehen.js → ZIEHEN.
import { ZIEHEN } from '../../../design/aussehen.js';

// ab 0.77.0 (Bug Lukas, Vogelbuch): Liegt der Finger in einem inneren Scrollbereich (z. B. Buchseite .vb-blatt),
// der nicht ganz oben steht, scrollt man ihn hoch – das Fenster darf dann nicht mitgezogen werden.
function innenGescrollt(ziel, blatt) {
  for (let el = ziel; el && el !== blatt; el = el.parentElement) if (el.scrollTop > 0) return true;
  return false;
}

export function ziehenZumSchliessen(blatt, hg, schliessen) {
  let start = null; // { x, y, zeit } beim Aufsetzen, nur wenn das Fenster ganz oben steht
  let dy = 0;
  let zieht = false;

  const zuruecksetzen = (mitAnimation) => {
    blatt.classList.toggle('federt', mitAnimation); // ab 0.63.1: nicht 'zurueck' – so heißt auch der Zurück-Knopf (.zurueck), das Fenster wurde dann zum Knopf (Bug-Video Lukas)
    blatt.classList.remove('zieht');
    blatt.style.transform = '';
    hg.style.opacity = '';
  };

  blatt.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || blatt.scrollTop > 0 || innenGescrollt(e.target, blatt)) { start = null; return; }
    const t = e.touches[0];
    start = { x: t.clientX, y: t.clientY, zeit: Date.now() };
    dy = 0;
    zieht = false;
    blatt.classList.remove('federt');
    blatt.classList.add('bewegt'); // Einfahr-Animation nicht neu starten, wenn sich die Klassen ändern
  }, { passive: true });

  blatt.addEventListener('touchmove', (e) => {
    if (!start) return;
    const t = e.touches[0];
    const neu = t.clientY - start.y;
    if (!zieht) {
      // erst entscheiden, wenn klar nach unten (nicht seitlich, nicht nach oben = normales Scrollen)
      if (Math.abs(neu) < ZIEHEN.startPx && Math.abs(t.clientX - start.x) < ZIEHEN.startPx) return;
      if (neu <= 0 || Math.abs(t.clientX - start.x) > Math.abs(neu) || blatt.scrollTop > 0 || innenGescrollt(e.target, blatt)) { start = null; return; }
      zieht = true;
      blatt.classList.add('zieht');
    }
    if (e.cancelable) e.preventDefault(); // kein Federn des Inhalts (das zeigte das Holz)
    dy = Math.max(0, neu);
    blatt.style.transform = `translateY(${dy}px)`;
    hg.style.opacity = String(Math.max(0.2, 1 - dy / (blatt.offsetHeight || 1)));
  }, { passive: false });

  const ende = () => {
    if (!start) return;
    const dauer = Math.max(1, Date.now() - start.zeit);
    start = null;
    if (!zieht) return;
    const weit = dy > blatt.offsetHeight * ZIEHEN.schliessenAnteil;
    const schnell = dy > ZIEHEN.wischMinPx && dy / dauer > ZIEHEN.wischTempo;
    if (weit || schnell) {
      blatt.classList.remove('zieht');
      blatt.classList.add('federt', 'raus');
      blatt.style.transform = 'translateY(100%)';
      hg.style.opacity = '0';
      // ab 1.13.0 (Stabilitäts-Check): nur schließen, wenn dieses Blatt noch offen ist (sonst träfe es ein neues Fenster)
      setTimeout(() => { if (blatt.isConnected) schliessen(); }, ZIEHEN.rausMs);
    } else zuruecksetzen(true);
  };
  blatt.addEventListener('touchend', ende);
  blatt.addEventListener('touchcancel', ende);
}
