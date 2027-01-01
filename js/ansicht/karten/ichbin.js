// ANSICHT: Rainbow-Karte „ICH BIN“ (ab 1.41.0, Wunsch Lukas): Fenster mit Karte, Lichtern und Finale, Banner in der Sammlung und
// die Show, wenn aus drei eins wird. Logik: js/logik/ichbin.js. Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { ICHBIN } from '../../inhalte/ichbin.js';
import { ICHBIN_BILDER, ICHBIN_BAND } from '../../../design/ichbin.js';
import { mitarbeiterAussehen, ANIMATION } from '../../../design/aussehen.js';
import { ichbinPhase, ichbinLichter, ichbinWirkung } from '../../logik/ichbin.js';
import { schalterAn } from '../../logik/schalter.js';
import { esc, prozent } from '../format.js';
import { blattKopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { bandStarten } from './ichbinband.js';
import { Z } from './zustand.js';

const T = TEXTE.ichbin;

// Die Karte. da = true: in voller Pracht; sonst dunkel, mit den drei Lichtern (lichter = ids, die brennen)
function karteHtml(da, lichter = []) {
  const lampen = ICHBIN.lichter.map((l) => `<i class="ib-lampe l-${l.id}${lichter.includes(l.id) ? ' an' : ''}"></i>`).join('');
  return `<div class="ib-karte ${da ? 'da' : 'dunkel'}" role="img" aria-label="${esc(da ? `${T.name}, ${T.unter}` : T.geheim)}">
    <img class="ib-grund" src="${ICHBIN_BILDER.grund}" alt="" decoding="async">
    ${da ? `<img class="ib-bogen" src="${ICHBIN_BILDER.bogen}" alt="" decoding="async">
    <canvas class="ib-band" width="${ICHBIN_BAND.breite}" height="${ICHBIN_BAND.hoehe}"></canvas><span class="ib-folie"></span>` : `<span class="ib-nacht"></span><span class="ib-lampen">${lampen}</span>`}
    <span class="ib-schrift"><b>${esc(da ? T.name : T.geheim)}</b>${da ? `<small>${esc(T.unter)}</small>` : ''}</span>
    ${da ? `<span class="ib-fuss"><i>${esc(T.vers)}</i><i>${esc(T.art)}</i></span>` : ''}
  </div>`;
}

const zeile = (klasse, bildHtml, name, text, wert, ziel, fertig) => `<div class="ib-zeile ${klasse}${fertig ? ' fertig' : ''}">
    ${bildHtml}<span class="ib-text">${name ? `<b>${esc(name)}</b>` : ''}<small>${esc(text)}</small>
      <span class="ib-balken"><i style="width:${prozent(ziel ? wert / ziel : 0)}%"></i></span></span>
    <span class="ib-wert">${esc(fertig ? T.brennt : T.stand(wert, ziel))}</span></div>`;

function lichterHtml(zustand) {
  return ichbinLichter(zustand).map((l) => zeile(`l-${l.id}`, `<span class="ib-portraet">${mitarbeiterAussehen(l.id).portraet || ''}</span>`,
    T.lichter[l.id].name, T.lichter[l.id].text(l.ziel), l.wert, l.ziel, l.brennt)).join('');
}

function unterHtml(zustand, phase) {
  const kopf = (titel, text) => `<h3 class="ib-titel">${esc(titel)}</h3><p class="ib-p">${esc(text)}</p>`;
  if (phase === 'lichter') return `<p class="ib-p">${esc(T.lichterText)}</p>${lichterHtml(zustand)}`;
  if (phase === 'finale') {
    const F = ICHBIN.finale, siege = zustand.dauerhaft.ichbin?.siege || 0;
    return `${kopf(T.finaleTitel, T.finaleText)}<div class="ib-zeile"><span class="ib-text"><small>${esc(T.leute(F.leute))}</small></span></div>
      <div class="ib-oder">${esc(T.oder)}</div>${zeile('', '', '', T.siege(F.siege), siege, F.siege, false)}
      ${schalterAn('match') ? `<button class="segen-knopf prestige-knopf" data-ichbin-desert>${esc(T.zuDesert)}</button>` : `<p class="ib-p">${esc(T.desertZu)}</p>`}`;
  }
  if (phase === 'bereit') return `${kopf(T.bereitTitel, T.bereitText)}<button class="segen-knopf prestige-knopf" data-ichbin-licht>${esc(T.zumLicht)}</button>`;
  const W = ICHBIN.wirkung, w = ichbinWirkung(zustand, Date.now());
  const fuss = w.phase === 'bereit' ? `<button class="segen-knopf prestige-knopf" data-ichbin-start>${esc(T.starten)}</button>`
    : `<p class="ib-p ib-stand">${esc(w.phase === 'aktiv' ? T.laeuft : T.genutzt)}</p>`;
  return `<h3 class="ib-titel">${esc(T.wirkungTitel)}</h3><p class="ib-p">${esc(T.wirkung(W.dauerSek, W.minutenProSek))}</p>
    <p class="ib-p">${esc(T.regenbogen(Math.round(W.bonus * 100)))}</p>${fuss}<p class="ib-klein">${esc(T.einmal)}</p>`;
}

export function ichbinOeffnen(ebene, zustand, aktionen) {
  if (['aus', 'verborgen'].includes(ichbinPhase(zustand))) return;
  fenster(ebene, 'ichbin', null, '', aktionen);
  kartenAktualisieren(zustand);
  bandStarten(Z.offen?.blatt.querySelector('.ib-karte.da'));
}

export function ichbinHtml(zustand) {
  const phase = ichbinPhase(zustand), da = phase === 'da';
  return `${blattKopf(T.schliessen, `<h2 class="karte-titel">${esc(da ? T.fenster : T.lichterTitel)}</h2>`)}
    ${karteHtml(da, ichbinLichter(zustand).filter((l) => l.brennt).map((l) => l.id))}
    <div class="ib-unter">${unterHtml(zustand, phase)}</div>`;
}

// Klicks im Fenster. Rückgabe: true = erledigt
export function ichbinKlick(e, aktionen) {
  if (e.target.closest('[data-ichbin-desert]')) { aktionen.ichbinDesert(); return true; }
  if (e.target.closest('[data-ichbin-licht]')) { aktionen.ichbinZumLicht(); return true; }
  if (e.target.closest('[data-ichbin-start]')) { aktionen.ichbinStarten(); return true; }
  return false;
}

// Banner in der Sammlung (Reiter Charaktere). Ohne alle drei Legendären nur „???“ und nicht antippbar
export function ichbinBannerHtml(zustand) {
  const phase = ichbinPhase(zustand);
  if (phase === 'aus') return '';
  const da = phase === 'da';
  const lampen = ['lichter', 'finale', 'bereit'].includes(phase)
    ? `<span class="ib-reihe">${ichbinLichter(zustand).map((l) => `<i class="ib-lampe l-${l.id}${l.brennt ? ' an' : ''}"></i>`).join('')}</span>` : '';
  const innen = `<span class="ib-b-bild">${da ? `<img src="${ICHBIN_BILDER.grund}" alt="" decoding="async">` : ''}</span>
    <span class="ib-b-text"><b>${esc(da ? T.name : T.geheim)}</b><small>${esc(T.banner[phase])}</small></span>${lampen}`;
  return phase === 'verborgen' ? `<div class="ib-banner verborgen">${innen}</div>`
    : `<button class="ib-banner ${phase}" data-ichbin-oeffnen>${innen}</button>`;
}

// Aus drei wird eins: drei Lichter kreisen ineinander, Lichtblitz, die Karte erscheint. Antippen schließt (erst, wenn sie da ist)
export function ichbinShowZeigen(ebene, fertig) {
  const show = document.createElement('button');
  show.className = 'ib-show';
  show.innerHTML = `<span class="ib-s-lichter">${ICHBIN.lichter.map((l) => `<i class="l-${l.id}"></i>`).join('')}</span><span class="ib-s-blitz"></span>
    <span class="ib-s-karte">${karteHtml(true)}</span><span class="ib-s-weiter">${esc(T.weiter)}</span>`;
  let offen = false;
  setTimeout(() => { show.classList.add('zeigt'); bandStarten(show.querySelector('.ib-karte')); }, ANIMATION.ichbinVereintMs);
  setTimeout(() => { offen = true; show.classList.add('offen'); }, ANIMATION.ichbinOffenMs);
  show.addEventListener('click', () => { if (offen) { show.remove(); fertig?.(); } });
  ebene.append(show);
}
