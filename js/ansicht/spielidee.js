// ANSICHT: „Dein eigenes Mini-Spiel“ (ab 1.43.0, Wunsch Lukas 02.01.2027): Fenster mit Textfeld und die Sprechblase, die einmal
// auf den Knopf zeigt. Texte: TEXTE.spielidee, Aussehen: design/elemente-17zb-spielidee.css, Knopf: js/ansicht/rahmen.js.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { el } from './dom.js';
import { esc } from './format.js';

// daten = { angemeldet, status: 'bereit' | 'sendet' | 'fehler' | 'zu_oft' }. Wie beim Feedback bleibt die Eingabe beim Abgleich stehen
export function spielideeHtml(daten) {
  const T = TEXTE.spielidee, sendet = daten.status === 'sendet';
  const meldung = daten.status === 'fehler' ? T.fehler : daten.status === 'zu_oft' ? T.zuOft : '';
  return `<div class="shop-kopf"><h2 class="shop-titel">${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <form class="feedback-form" data-spielidee>
      <p class="spielidee-text">${esc(T.text)}</p>
      ${daten.angemeldet ? `<textarea name="text" maxlength="${REGELN.spielidee.maxZeichen}" placeholder="${esc(T.platzhalter)}" aria-label="${esc(T.platzhalter)}" rows="6"></textarea>
      <label class="spielidee-name"><input type="checkbox" name="name"><span>${esc(T.nameOk)}</span></label>
      <p class="feedback-hinweis">${esc(T.klein)}</p>
      ${meldung ? `<p class="feedback-meldung" role="alert">${esc(meldung)}</p>` : ''}
      <button type="button" class="segen-knopf prestige-knopf" data-spielidee-senden ${sendet ? 'disabled' : ''}>${esc(sendet ? T.sendet : T.senden)}</button>`
    : `<p class="spielidee-konto">${esc(T.konto)}</p>
      <button type="button" class="segen-knopf prestige-knopf" data-spielidee-konto>${esc(T.zumKonto)}</button>`}
    </form>`;
}

// Sprechblase über dem Knopf. zeigen(false) nimmt sie weg
export function spielideeHinweisEinrichten({ oeffnen, ok }) {
  let blase = null;
  return {
    zeigen(an) {
      if (!an) { blase?.remove(); blase = null; return; }
      if (blase) return;
      const T = TEXTE.spielidee;
      blase = el('div', 'spielidee-blase');
      blase.setAttribute('role', 'status');
      const text = el('button', 'spielidee-blase-text'), zu = el('button', 'einstieg-knopf');
      text.type = zu.type = 'button';
      text.textContent = T.hinweis; zu.textContent = T.hinweisOk;
      text.addEventListener('click', oeffnen); zu.addEventListener('click', ok);
      blase.append(text, zu);
      document.body.appendChild(blase);
    },
  };
}
