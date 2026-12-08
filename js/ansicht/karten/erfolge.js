// ANSICHT: Erfolge: Übersicht und Detail-Fenster mit Medaillen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { seltenheitAussehen, SYMBOLE, erfolgAussehen, medailleFuer, medailleBild } from '../../../design/aussehen.js';
import { alleErfolgStaende, erfolgStand, erfolgStufen, erfolgFuer } from '../../logik/erfolge.js';
import { bild } from '../../../design/assets.js';
import { zahl, esc, prozent } from '../format.js';
import { zurueckKnopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';

// Ein Erfolg mit allen Stufen (ab 0.9.0-4); daten = id des Erfolgs
export function erfolgOeffnen(ebene, zustand, aktionen, id) {
  if (!erfolgFuer(id)) return;
  fenster(ebene, 'erfolg', id, '', aktionen);
  kartenAktualisieren(zustand);
}

export function erfolgeOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'erfolge', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Medaille: Farbe/Bild je nach Rang, Symbol des Erfolgs in der Mitte, Stufe als Band
function medaille(stand, gross = false) {
  const art = medailleFuer(stand.erreicht, stand.stufenGesamt);
  const bildUrl = medailleBild(art);
  return `<div class="medaille m-${art} ${gross ? 'gross' : ''}">${bildUrl ? bild(bildUrl, '', 'md-bild') : ''}
      <span class="md-symbol">${erfolgAussehen(stand.erfolg.id).symbol}</span>
      <span class="md-stufe" aria-label="${esc(TEXTE.erfolge.stufe(stand.erreicht, stand.stufenGesamt))}">${esc(TEXTE.erfolge.stufeBand(stand.erreicht, stand.stufenGesamt))}</span></div>`;
}

// ab 0.33.0: kleines Karten-Schild an der Ecke des Belohnungs-Knopfs, Rand in der Farbe der Seltenheit
function karteSchild(seltenheit) {
  if (!seltenheit) return '';
  return `<span class="ek-karte" data-seltenheit="${esc(seltenheit)}" role="img"
    aria-label="${esc(TEXTE.erfolge.karteBelohnung(TEXTE.seltenheit[seltenheit] || ''))}">${SYMBOLE.karte}</span>`;
}

function erfolgKnopf(stand) {
  const T = TEXTE.erfolge;
  const karte = karteSchild(stand.naechsteKarte);
  if (stand.offen > 0) {
    return `<button class="erfolg-knopf bereit" data-erfolg-einsammeln="${esc(stand.erfolg.id)}">
      <small>${esc(T.einsammeln)}</small><b>${SYMBOLE.segen} ${zahl(stand.naechsteBelohnung)}</b>${karte}</button>`;
  }
  if (stand.fertig) return `<div class="erfolg-knopf fertig"><b>${SYMBOLE.fertig}</b></div>`;
  return `<div class="erfolg-knopf" aria-label="${esc(T.belohnung)}"><small>${esc(T.belohnung)}</small><b>${SYMBOLE.segen} ${zahl(stand.naechsteBelohnung)}</b>${karte}</div>`;
}

function erfolgZeile(stand, rang = false) {
  const T = TEXTE.erfolge;
  const id = stand.erfolg.id;
  const name = rang ? T.rang : T[id].name;
  const fortschritt = stand.fertig ? T.fertig : T.fortschritt(zahl(stand.wert), zahl(stand.ziel));
  return `<div class="erfolg ${rang ? 'erfolg-rang' : ''} ${stand.offen > 0 ? 'offen' : ''}" data-erfolg-details="${esc(id)}" role="button" aria-label="${esc(T.details(name))}">
      ${medaille(stand, rang)}
      <div class="erfolg-text">
        <div class="erfolg-name"><b>${esc(name)}</b></div>
        <div class="erfolg-balken"><div style="width:${prozent(stand.anteil)}%"></div><span>${esc(fortschritt)}</span></div>
      </div>
      ${erfolgKnopf(stand)}</div>`;
}

function erfolgName(id) {
  return id === 'rang' ? TEXTE.erfolge.rang : TEXTE.erfolge[id].name;
}

// Eine Stufe im Detail-Fenster: Nummer als kleine Medaille, Ziel, Balken bzw. Status, Belohnung
function stufeZeile(st, gesamt, erfolgId) {
  const T = TEXTE.erfolge;
  const art = medailleFuer(st.status === 'gesperrt' || st.status === 'aktuell' ? 0 : st.nr, gesamt);
  const mitte = st.status === 'aktuell'
    ? `<div class="erfolg-balken"><div style="width:${prozent(st.anteil)}%"></div><span>${esc(T.fortschritt(zahl(st.wert), zahl(st.ziel)))}</span></div>`
    : `<small>${esc(st.status === 'gesperrt' ? T.gesperrt : st.status === 'eingesammelt' ? T.eingesammelt : T.geschafft)}</small>`;
  const rechts = st.naechsteBereit
    ? `<button class="erfolg-knopf bereit" data-erfolg-einsammeln="${esc(erfolgId)}"><small>${esc(T.einsammeln)}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></button>`
    : st.status === 'eingesammelt'
      ? `<div class="erfolg-knopf fertig" aria-label="${esc(T.eingesammelt)}"><small>${SYMBOLE.fertig}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></div>`
      : `<div class="erfolg-knopf" aria-label="${esc(T.belohnung)}"><small>${esc(T.belohnung)}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></div>`;
  // ab 0.33.0: Stufen mit Karte bekommen ein Schild mit Seltenheit (Symbol + Name) und einen farbigen Rand
  const kartenZeile = st.karte
    ? `<span class="stufe-karte" data-seltenheit="${esc(st.karte)}"><i>${seltenheitAussehen(st.karte).symbol}</i>${esc(T.karteBelohnung(TEXTE.seltenheit[st.karte] || ''))}</span>` : '';
  return `<div class="stufe s-${st.status}" ${st.karte ? `data-karte="${esc(st.karte)}"` : ''}>
      <span class="stufe-nr medaille klein m-${art}"><span class="md-symbol">${zahl(st.nr)}</span></span>
      <div class="erfolg-text"><div class="erfolg-name"><b>${esc(T.stufeNr(st.nr))}</b><span class="stufe-ziel">${zahl(st.ziel)}</span></div>${kartenZeile}${mitte}</div>
      ${rechts}</div>`;
}

export function erfolgDetailHtml(id, zustand) {
  const T = TEXTE.erfolge;
  return `
    <div class="karte-kopf">${zurueckKnopf()}<h2 class="karte-titel">${esc(erfolgName(id))}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${erfolgStufenHtml(id, zustand)}`;
}

// Medaille, Fortschritt und alle Stufen eines Erfolgs (ab 0.63.0 auch auf der letzten Seite des Vogelkunde-Buchs)
export function erfolgStufenHtml(id, zustand) {
  const T = TEXTE.erfolge;
  const erfolg = erfolgFuer(id);
  const stand = erfolgStand(zustand, erfolg);
  const stufen = erfolgStufen(zustand, erfolg).map((st) => ({ ...st, wert: stand.wert }));
  const fortschritt = stand.fertig ? T.fertig : T.fortschritt(zahl(stand.wert), zahl(stand.ziel));
  return `
    <div class="erfolg-detail-kopf">${medaille(stand, true)}
      <div class="erfolg-text"><div class="karte-unter">${esc(id === 'rang' ? T.rangZaehlt : T[id].zaehlt)}</div>
        <div class="erfolg-balken"><div style="width:${prozent(stand.anteil)}%"></div><span>${esc(fortschritt)}</span></div></div></div>
    <h3 class="abschnitt">${esc(T.stufenKopf(stand.erreicht, stand.stufenGesamt))}</h3>
    <div class="stufen-liste">${stufen.map((st) => stufeZeile(st, stand.stufenGesamt, id)).join('')}</div>`;
}

export function erfolgeHtml(zustand) {
  const T = TEXTE.erfolge;
  const staende = alleErfolgStaende(zustand);
  const rang = staende.find((s) => s.erfolg.id === 'rang');
  const rest = staende.filter((s) => s !== rang);
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.erfolge} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="erfolge-tafel">${erfolgZeile(rang, true)}</div>
    <div class="erfolge-liste">${rest.map((s) => erfolgZeile(s)).join('')}</div>`;
}
