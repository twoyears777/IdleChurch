// ANSICHT: kleine DOM-Helfer (ab 0.36.0, Aufräumen C4 – vorher in welt.js, trade.js und szenen.js je eine Kopie)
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
