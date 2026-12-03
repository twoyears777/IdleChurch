// ANSICHT: kleine DOM-Helfer (ab 0.36.0, Aufräumen C4 – vorher in welt.js, trade.js und szenen.js je eine Kopie)
export function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
