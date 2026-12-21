// ANSICHT: Spielwelt, Flug-Texte, Karren-Abfahrt, Auszahlungs-Zahlen (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { ANIMATION } from '../../../design/aussehen.js';
import { zahl } from '../format.js';
import { el, weltRuht } from '../dom.js';

// Bibel-Karren eingesammelt (ab 0.20.0, Wunsch Lukas): eine Kopie hüpft kurz, fährt weich nach rechts weg und blendet aus,
// während der echte Karren sofort ausgeblendet wird. Der Segen fliegt separat zur Anzeige (segenZumKonto).
export function karrenAbfahren(karren) {
  const r = karren.getBoundingClientRect();
  const k = karren.cloneNode(true);
  k.removeAttribute('hidden');
  k.disabled = true;
  k.className = 'karren karren-weg';
  k.style.position = 'fixed';
  k.style.left = (r.left + r.width / 2) + 'px';
  k.style.top = (r.bottom - r.height * 0.22) + 'px'; // dieselbe Stelle wie translate(-50%, -78%) am Wegpunkt
  document.body.appendChild(k);
  setTimeout(() => k.remove(), ANIMATION.karrenWegMs);
}

// Fliegende Zahl über einer Figur (ab 0.32.0, Ruth): von = angetippte Figur, die Zahl steigt über ihrem Platz auf
export function flugBei(von, text, klasse = '') {
  const ort = von?.parentElement;
  if (!ort) return;
  const f = el('div', 'flug ' + klasse);
  f.textContent = text;
  ort.appendChild(f);
  setTimeout(() => f.remove(), ANIMATION.flugMs);
}

export function fliegen(ansichten, id, text, klasse = '') {
  const a = ansichten.get(id);
  if (!a) return;
  const f = el('div', 'flug ' + klasse);
  f.textContent = text;
  a.box.appendChild(f);
  setTimeout(() => f.remove(), ANIMATION.flugMs);
}

// Automatische Auszahlung als fliegende Zahl. Schnelle Ministries zahlen viele Male pro Sekunde aus:
// dann wird zusammengezählt und höchstens alle ANIMATION.flugAbstandMs eine Zahl gezeigt (ab 0.7.0).
export function auszahlungFliegen(ansichten, id, betrag, jetzt) {
  const a = ansichten.get(id);
  if (!a) return;
  a.flugSumme = (a.flugSumme || 0) + betrag;
  if (jetzt - (a.flugZuletzt ?? -Infinity) < ANIMATION.flugAbstandMs) return;
  a.flugZuletzt = jetzt;
  // ab 1.18.0 (Messung Claude: ≈ 14 neue Elemente je Sekunde, die Hälfte davon außerhalb des Bildes, auch unter offenen Fenstern):
  // keine Zahl, wenn der Block nicht im Bild ist (.aus-sicht, sicht.js) oder die Welt ruht
  if (!a.box.classList.contains('aus-sicht') && !weltRuht()) fliegen(ansichten, id, '+' + zahl(a.flugSumme));
  a.flugSumme = 0;
}
