// ANSICHT: Tag-Nacht-Rhythmus der normalen Welt (ab 0.80.0, Wunsch Lukas: Hinweis, wann Nacht- und Dämmerungsvögel kommen).
// Eine Schicht über der Spielwelt (unter Knöpfen, Kopf, Leiste und Fenstern); html[data-tageszeit] = 'daemmerung' | 'nacht'
// färbt sie (design/elemente-17g-tageszeit.css). Welche Tageszeit: js/logik/voegel.js (Server-Zeit, Schalter 'tagnacht').
// Nur im normalen Spiel (Event-Welten haben eigene Stimmung). Keine Texte, Farben oder Spielwerte; Zeiten in design/aussehen.js (ANIMATION).
import { weltTageszeit } from '../logik/voegel.js';
import { serverJetzt } from '../system/serverzeit.js';
import { ANIMATION } from '../../design/aussehen.js';
import { himmelBauen } from './welt/nachtdeko.js'; // ab 0.97.0: Sternschnuppen (Mond ab 1.7.0 in der Welt)

// ab 0.96.0 (Feedback Lukas: „raustabben nachts → erst Tag, dann langsam Nacht“): versteckt bleibt die Tageszeit stehen;
// beim Öffnen/Zurückkommen sofort ohne Überblenden (html.tz-sofort), bis die Server-Zeit da ist nach der Handy-Uhr
// (nur fürs Aussehen – die Nacht-/Dämmerungsvögel brauchen weiter die Server-Zeit). Langsam nur beim echten Wechsel.
function setzen(sofort = false) {
  if (document.hidden) return;
  const zeit = weltTageszeit(serverJetzt() ?? Date.now());
  const html = document.documentElement;
  if ((html.dataset.tageszeit || null) === zeit) return;
  if (sofort) {
    html.classList.add('tz-sofort');
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('tz-sofort')));
  }
  if (zeit) html.dataset.tageszeit = zeit;
  else delete html.dataset.tageszeit;
}

export function tageszeitEinrichten() {
  if (document.getElementById('tageszeit')) return;
  const schicht = document.createElement('div');
  schicht.id = 'tageszeit';
  schicht.setAttribute('aria-hidden', 'true');
  himmelBauen(schicht);
  document.body.appendChild(schicht);
  setzen(true);
  // Server-Zeit kommt kurz nach dem Start bzw. nach dem Zurückkommen → bald noch einmal prüfen
  setTimeout(setzen, ANIMATION.tageszeitNachholenMs);
  setInterval(() => { if (!document.hidden) setzen(); }, ANIMATION.tageszeitPruefenMs); // ab 1.17.0 nicht im Hintergrund (beim Zurückkommen setzen(true))
  document.addEventListener('visibilitychange', () => { setzen(true); if (!document.hidden) setTimeout(setzen, ANIMATION.tageszeitNachholenMs); });
}
