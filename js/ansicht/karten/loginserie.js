// ANSICHT: Login-Serie (ab 0.58.0, Wunsch Lukas). 7 Felder (Tag 1–4 oben, Tag 5–6 + großer Tag 7 unten), darunter Abholen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { LOGIN_SERIE } from '../../inhalte/loginserie.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { mitarbeiterAussehen, SYMBOLE, truheBild } from '../../../design/aussehen.js';
import { esc } from '../format.js';
import { loginSerieStand } from '../../logik/loginserie.js';
import { fenster, kartenAktualisieren } from './fenster.js';

export function loginSerieOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'loginserie', null, '', aktionen);
  kartenAktualisieren(zustand);
}

function belohnungAnzeige(b) {
  const T = TEXTE.loginSerie;
  if (b.art === 'segen') return { bild: SYMBOLE.segen, text: T.segen(b.menge) };
  if (b.art === 'spenden') return { bild: SYMBOLE.spenden, text: T.spenden(b.minuten) };
  if (b.art === 'tempo') return { bild: SYMBOLE.tempoKnopf, text: T.tempo(b.faktor, b.minuten) };
  if (b.art === 'truhe') return { bild: truheBild(b.truhe), text: TEXTE.shop.truhen[b.truhe]?.name || b.truhe };
  const c = charakterFuer(b.charakter);
  const a = mitarbeiterAussehen(b.charakter);
  return { bild: a.portraet || `<span class="tcg-emoji">${a.bild}</span>`, text: T.karte(c?.name || b.charakter, b.anzahl) };
}

export function loginSerieHtml(zustand) {
  const T = TEXTE.loginSerie;
  const st = loginSerieStand(zustand, Date.now());
  const felder = LOGIN_SERIE.tage.map((liste, i) => {
    const status = i < st.abgeholt ? 'abgeholt' : i === st.heute && st.bereit ? 'bereit' : 'gesperrt';
    const teile = liste.map(belohnungAnzeige);
    const text = teile.map((t) => t.text).join(' + ');
    return `<div class="serie-feld" data-status="${status}" ${i === LOGIN_SERIE.tage.length - 1 ? 'data-gross' : ''}
        aria-label="${esc(`${T.tag(i + 1)}: ${text}`)}">
      <span class="serie-tag">${esc(T.tag(i + 1))}</span>
      <span class="serie-bilder">${teile.map((t) => `<span class="serie-bild">${t.bild}</span>`).join('')}</span>
      <span class="serie-text">${esc(text)}</span>
      ${status === 'abgeholt' ? `<span class="serie-haken">${SYMBOLE.passHaken}</span>` : ''}
    </div>`;
  }).join('');
  const knopf = st.bereit
    ? `<button class="segen-knopf prestige-knopf serie-abholen" data-loginserie-abholen>${esc(T.abholen)}</button>`
    : `<div class="serie-morgen">${esc(T.morgen)}</div>`;
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter serie-unter">${esc(T.untertitel)}</div>
    <div class="serie-raster">${felder}</div>
    <div class="serie-stand">${esc(T.serie(st.abgeholt))}</div>
    ${knopf}
    <div class="serie-hinweis">${esc(T.hinweis)}</div>`;
}
