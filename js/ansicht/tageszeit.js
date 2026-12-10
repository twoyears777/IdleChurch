// ANSICHT: Tag-Nacht-Rhythmus der normalen Welt (ab 0.80.0, Wunsch Lukas: Hinweis, wann Nacht- und Dämmerungsvögel kommen).
// Eine Schicht über der Spielwelt (unter Knöpfen, Kopf, Leiste und Fenstern); html[data-tageszeit] = 'daemmerung' | 'nacht'
// färbt sie (design/elemente-17g-tageszeit.css). Welche Tageszeit: js/logik/voegel.js (Server-Zeit, Schalter 'tagnacht').
// Nur im normalen Spiel (Event-Welten haben eigene Stimmung). Keine Texte, Farben oder Spielwerte; Zeiten in design/aussehen.js (ANIMATION).
import { weltTageszeit } from '../logik/voegel.js';
import { serverJetzt } from '../system/serverzeit.js';
import { ANIMATION } from '../../design/aussehen.js';

function setzen() {
  const zeit = document.hidden ? null : weltTageszeit(serverJetzt());
  const html = document.documentElement;
  if (zeit) html.dataset.tageszeit = zeit;
  else delete html.dataset.tageszeit;
}

export function tageszeitEinrichten() {
  if (document.getElementById('tageszeit')) return;
  const schicht = document.createElement('div');
  schicht.id = 'tageszeit';
  schicht.setAttribute('aria-hidden', 'true');
  document.body.appendChild(schicht);
  setzen();
  // Server-Zeit kommt kurz nach dem Start bzw. nach dem Zurückkommen → bald noch einmal prüfen
  setTimeout(setzen, ANIMATION.tageszeitNachholenMs);
  setInterval(setzen, ANIMATION.tageszeitPruefenMs);
  document.addEventListener('visibilitychange', () => { setzen(); if (!document.hidden) setTimeout(setzen, ANIMATION.tageszeitNachholenMs); });
}
