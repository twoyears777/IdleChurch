// ANSICHT: Jünger-Rätsel der Jüngerschaftsschule (ab 1.12.0, Wunsch Lukas 20.12.2026). Logik: js/logik/raetsel.js.
// Öffnet aus der Sammlung (Reiter Ministries) und von der Karte der Jüngerschaftsschule, nur mit Schalter 'juengerschule'.
// Keine eigenen Texte (TEXTE.raetsel), Farben (design/elemente-17q-raetsel.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { esc, prozent } from '../format.js';
import { aktuellesRaetsel, raetselPruefen, raetselStand } from '../../logik/raetsel.js';
import { blattKopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

export function raetselOeffnen(ebene, zustand, aktionen) {
  Z.raetselFertig = null;
  fenster(ebene, 'raetsel', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Gelöstes Rätsel merken (Brett bleibt stehen, bis „Nächstes Rätsel“) – ergebnis aus raetselAbschliessen
export function raetselFertigZeigen(raetsel, ergebnis) {
  Z.raetselFertig = { raetsel, ergebnis };
}
export function raetselWeiter() { Z.raetselFertig = null; }

// Fortschritt der Jüngerschaftsschule: Level + Balken (auch in der Sammlung)
export function raetselFortschrittHtml(zustand) {
  const T = TEXTE.raetsel;
  const s = raetselStand(zustand);
  const text = !s.frei ? T.bisFrei : s.hoechstes ? T.hoechstes : T.bisLevel(s.noetig - s.imLevel, s.level + 1);
  return `<div class="rt-stand">${s.frei ? `<span class="rt-level">${esc(T.level(s.level))}</span>` : ''}
    <div class="rt-balken"><i style="width:${prozent(s.anteil)}%"></i><b>${esc(s.hoechstes ? T.geloest(s.geloest) : s.frei ? T.fortschritt(s.imLevel, s.noetig) : T.fortschritt(0, 1))}</b></div>
    <small>${esc(text)}</small></div>`;
}

// Knopf in der Sammlung (Reiter Ministries): ab 1.39.0 mit Fortschritt in einer Tafel, neben der Karte der Jüngerschaftsschule
export function raetselBannerHtml(zustand) {
  const T = TEXTE.raetsel;
  const s = raetselStand(zustand);
  const text = !s.frei ? T.bisFrei : s.hoechstes ? T.geloest(s.geloest) : T.bisLevel(s.noetig - s.imLevel, s.level + 1);
  return `<button class="raetsel-banner" data-raetsel-oeffnen><span class="rb-kopf"><span class="rb-bild">${bild(ASSETS.raetselJuenger, SYMBOLE.juenger)}</span>
    <span class="rb-text"><b>${esc(T.knopf)}</b><small>${esc(text)}</small></span></span>
    <span class="az-balken"><i style="width:${prozent(s.anteil)}%"></i></span><span class="rb-los">${esc(T.loesen)}</span></button>`;
}

function zelleHtml(r, i, konflikt, fertig) {
  const T = TEXTE.raetsel;
  const { n, bereiche, felder } = r;
  const z = Math.floor(i / n), s = i % n, b = bereiche[i];
  const rand = [
    z === 0 || bereiche[i - n] !== b ? 'ro' : '', z === n - 1 || bereiche[i + n] !== b ? 'ru' : '',
    s === 0 || bereiche[i - 1] !== b ? 'rl' : '', s === n - 1 || bereiche[i + 1] !== b ? 'rr' : '',
  ].filter(Boolean).join(' ');
  const w = felder[i];
  const inhalt = w === 2 ? `<span class="rt-juenger">${bild(ASSETS.raetselJuenger, SYMBOLE.juenger)}</span>` : w === 1 ? '<span class="rt-kreuz" aria-hidden="true"></span>' : '';
  return `<button class="rt-zelle rb-${b} ${rand}${konflikt.has(i) ? ' konflikt' : ''}" data-raetsel-feld="${i}"${fertig ? ' disabled' : ''}
    aria-label="${esc(T.feldLabel(z + 1, s + 1, T.inhalt[w]))}">${inhalt}</button>`;
}

export function raetselHtml(zustand) {
  const T = TEXTE.raetsel;
  const fertig = Z.raetselFertig;
  const r = fertig ? fertig.raetsel : aktuellesRaetsel(zustand);
  const pruefung = raetselPruefen(r);
  const zellen = r.felder.map((_, i) => zelleHtml(r, i, pruefung.konflikt, !!fertig)).join('');
  const e = fertig?.ergebnis;
  const geschafft = fertig ? `<div class="rt-geschafft"><b>${esc(T.geschafft)}</b>
      ${e?.freigeschaltet ? `<p>${esc(T.freigeschaltet)}</p>` : e?.neuesLevel ? `<p>${esc(T.levelHoch(e.level))}</p>` : ''}
      <button class="segen-knopf rt-weiter" data-raetsel-weiter>${esc(T.weiter)}</button></div>` : '';
  return `${blattKopf(T.schliessen, `<h2 class="karte-titel">${esc(T.titel)}</h2><span class="rt-groesse">${esc(T.groesse(r.n))}</span>`)}
    <p class="rt-regel">${esc(T.regel)}</p>
    ${raetselFortschrittHtml(zustand)}
    <div class="rt-brett${fertig ? ' fertig' : ''}" style="--n:${r.n}" role="grid">${zellen}</div>
    ${pruefung.konflikt.size && !fertig ? `<p class="rt-fehler">${esc(T.fehler)}</p>` : ''}
    ${geschafft}
    ${fertig ? '' : `<div class="rt-aktionen"><button class="rt-leeren" data-raetsel-leeren>${esc(T.leeren)}</button></div>
    <p class="rt-bedienung">${esc(T.bedienung)}</p>`}`;
}
