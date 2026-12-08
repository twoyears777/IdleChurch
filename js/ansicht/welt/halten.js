// ANSICHT: Knopf gedrückt halten = Aktion wiederholt, immer schneller (ab 0.60.0, QoL, Vorschlag Claude – genretypisch).
// Genutzt für „+1“ am Ministry. Kurzes Antippen bleibt ein normaler Klick. Nach dem Halten wird der Klick beim Loslassen
// geschluckt (sonst wäre es ein Kauf zu viel). Stoppt, sobald der Knopf gesperrt ist (zu wenig Geld), der Finger losgelassen
// wird oder der Browser die Berührung fürs Scrollen übernimmt (pointercancel). Zeiten: design/aussehen.js → ANIMATION.halten….
import { ANIMATION } from '../../../design/aussehen.js';

// muss VOR dem normalen click-Listener des Knopfs angemeldet werden (sonst käme der Kauf beim Loslassen doppelt)
export function haltenWiederholen(knopf, aktion) {
  let timer = null;
  let wiederholt = false;
  let abstand = ANIMATION.haltenStartAbstandMs;
  const stopp = () => { clearTimeout(timer); timer = null; };
  const schritt = () => {
    if (knopf.disabled || !knopf.isConnected) return stopp();
    aktion();
    wiederholt = true;
    abstand = Math.max(ANIMATION.haltenMinAbstandMs, abstand * ANIMATION.haltenBeschleunigung);
    timer = setTimeout(schritt, abstand);
  };
  knopf.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    stopp();
    wiederholt = false;
    abstand = ANIMATION.haltenStartAbstandMs;
    timer = setTimeout(schritt, ANIMATION.haltenVerzoegerungMs);
  });
  for (const art of ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu']) knopf.addEventListener(art, stopp);
  knopf.addEventListener('click', (e) => {
    if (!wiederholt) return;
    wiederholt = false;
    e.stopImmediatePropagation();
  });
}
