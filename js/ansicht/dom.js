// ANSICHT: kleine DOM-Helfer (ab 0.36.0, Aufräumen C4 – vorher in welt.js, trade.js und szenen.js je eine Kopie)
// ab 1.18.0 (Stabilität/Performance): Die Welt ruht, wenn die App im Hintergrund ist oder ein Fenster offen ist
// (body.fenster-auf, js/ansicht/karten/fenster.js – die Welt-Animationen stehen dann still). Neue Passanten, Vögel,
// Blasen und fliegende Zahlen starten in der Zeit nicht: unter dem Fenster sieht sie niemand, sie kosten nur Speicher.
import { schalterAn } from '../logik/schalter.js'; // ab 1.20.2: Diagnose-Schalter 'diagruhe'

export function weltRuht() {
  if (typeof document === 'undefined' || document.hidden) return true;
  // ab 1.20.2 (Diagnose iPhone-Abstürze): mit Schalter 'diagruhe' ruht die Welt bei offenem Fenster nicht (wie vor 1.18.0)
  return document.body.classList.contains('fenster-auf') && !schalterAn('diagruhe');
}

export function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// ab 0.60.0 (Leistungs-Check): hidden/disabled nur schreiben, wenn sich der Wert ändert. Vorher wurden sie in jedem Bild neu
// gesetzt (z. B. hidden = true auf schon versteckten Elementen) – das löste ~1500 DOM-Änderungen und 60 Style-Neuberechnungen
// pro Sekunde aus (Akku). Verhalten unverändert.
export function schalten(e, name, an) {
  if (e && e[name] !== !!an) e[name] = !!an;
}

// ab 1.13.0 (Stabilitäts-Check): aria-label nur schreiben, wenn sich der Text ändert (sonst bis zu 30 DOM-Änderungen/s je Figur)
export function ariaSetzen(e, text) {
  if (e && e.getAttribute('aria-label') !== text) e.setAttribute('aria-label', text);
}
