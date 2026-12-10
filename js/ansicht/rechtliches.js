// ANSICHT: Seite „Rechtliches“ (rechtliches/index.html, ab 0.85.0, Wunsch Lukas) – Impressum, Datenschutz, AGB.
// Baut die Seite aus js/inhalte/texte/rechtliches.js (Symbol aus design/aussehen.js). Keine eigenen Texte, keine Farben, sendet nichts ins Netz.
// Der Zurück-Link führt zum Spiel (../); Sprungmarken #impressum, #datenschutz, #agb.
import { TEXTE_RECHTLICHES as T } from '../inhalte/texte/rechtliches.js';
import { SYMBOLE } from '../../design/aussehen.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
const zeilen = (s) => esc(s).replace(/\n/g, '<br>');

function block(b) {
  if (b.h) return `<h3>${esc(b.h)}</h3>`;
  if (b.link) return `<p><a href="${esc(b.link.url)}" target="_blank" rel="noopener">${esc(b.link.text)}</a></p>`;
  if (b.liste) return `<ul>${b.liste.map((p) => `<li>${zeilen(p)}</li>`).join('')}</ul>`;
  return `<p>${zeilen(b.p || '')}</p>`;
}

export function rechtlichesHtml(texte = T) {
  const inhalt = texte.abschnitte.map((a) => `<a href="#${esc(a.id)}">${esc(a.titel)}</a>`).join('');
  const abschnitte = texte.abschnitte.map((a) => `<section id="${esc(a.id)}" class="recht-abschnitt">
      <h2>${esc(a.titel)}</h2>${a.bloecke.map(block).join('')}
      <a class="recht-oben" href="#oben">${esc(texte.nachOben)}</a></section>`).join('');
  return `<header id="oben" class="recht-kopf">
      <a class="recht-zurueck" href="../">${SYMBOLE.zurueck} ${esc(texte.zurueck)}</a>
      <h1>${esc(texte.titel)}</h1>
      <nav class="recht-inhalt" aria-label="${esc(texte.inhalt)}">${inhalt}</nav>
    </header>
    ${abschnitte}
    <p class="recht-stand">${esc(texte.stand)}</p>`;
}

const ziel = globalThis.document?.getElementById('rechtliches');
if (ziel) {
  document.title = T.seitenTitel;
  ziel.innerHTML = rechtlichesHtml();
  // Sprungmarke aus dem Link (z. B. rechtliches/#datenschutz) erst nach dem Aufbau anspringen
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
