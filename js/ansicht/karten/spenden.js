// ANSICHT: Spenden-Übersicht.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { aussehenFuer, SYMBOLE } from '../../../design/aussehen.js';
import { platzFaktor } from '../../logik/formeln.js';
import { spendenProSekunde } from '../../logik/spiel.js';
import { aktiveMinistries } from '../../logik/plaetze.js';
import { zahl, faktorKurz, esc } from '../format.js';
import { fenster, kartenAktualisieren } from './fenster.js';

export function spendenOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'spenden', null, '', aktionen);
  kartenAktualisieren(zustand);
}

export function spendenHtml(zustand) {
  const T = TEXTE.spendenUebersicht;
  const { summe, liste } = spendenProSekunde(zustand, aktiveMinistries(zustand));
  const zeilen = liste.map((e) => {
    const a = aussehenFuer(e.ministry.id);
    const prozent = Math.round(e.anteil * 100);
    return `<button class="zeile spenden-zeile" style="--farbe:${a.dach}" data-karte-ministry="${esc(e.ministry.id)}">
      ${a.symbol ? `<span class="z-symbol">${a.symbol}</span>` : ''}
      <div class="z-text"><b>${esc(e.ministry.name)}</b><span>${esc(T.stufe(e.stufe))} · ${esc(T.anteil(prozent))}</span>
        <span class="sz-platz">${esc(T.platzBonus(faktorKurz(platzFaktor(e.ministry.nr))))}</span>
        <div class="balken"><div style="width:${prozent}%"></div></div></div>
      <span class="sz-wert">${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(e.proSek)))}</span></button>`;
  }).join('');
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.spenden} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="spenden-summe"><span>${esc(T.gesamt)}</span><b>${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(summe)))}</b></div>
    ${liste.length ? zeilen : `<div class="zeile"><div class="z-text"><b>${esc(T.leer)}</b></div></div>`}`;
}
