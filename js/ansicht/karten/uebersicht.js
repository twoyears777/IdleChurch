// ANSICHT: Übersicht „Dein Durchlauf“ (ab 0.97.0, Schalter „uebersicht“) – 3 Reiter: Durchlauf | Boni | Offline.
// Rechnet nichts selbst (Zahlen aus js/logik/uebersicht.js), keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { aussehenFuer, SYMBOLE, PRUEFUNG_SYMBOLE } from '../../../design/aussehen.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { durchlaufInfo, spendenBoni, tempoBoni, ministryBoni, offlineInfo } from '../../logik/uebersicht.js';
import { zahl, faktorKurz, esc, prozent, dauer } from '../format.js';
import { kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

const REITER = ['durchlauf', 'boni', 'offline'];
let aktiv = 'durchlauf';

export function uebersichtZuruecksetzen() { aktiv = 'durchlauf'; }

export function uebersichtReiterWaehlen(reiter) {
  if (!REITER.includes(reiter) || reiter === aktiv) return;
  aktiv = reiter;
  if (Z.letzterZustand) kartenAktualisieren(Z.letzterZustand);
}

const reiterSymbol = { durchlauf: SYMBOLE.prestige, boni: SYMBOLE.bonus, offline: SYMBOLE.uhr };
const ministryName = (id) => MINISTRIES.find((m) => m.id === id)?.name || id;
const charName = (id) => charakterFuer(id)?.name || id;
const pct = (anteil) => TEXTE.uebersicht.prozent(Math.round(anteil * 1000) / 10);

function reiterHtml() {
  const R = TEXTE.uebersicht.reiter;
  return `<div class="album-reiter ub-reiter" role="tablist">${REITER.map((r) => {
    const an = r === aktiv;
    return `<button class="ar-knopf ${an ? 'aktiv' : ''}" role="tab" aria-selected="${an}" data-uebersicht-reiter="${r}">
      <span class="ar-symbol">${reiterSymbol[r]}</span><span class="ub-reiter-text">${esc(R[r])}</span></button>`;
  }).join('')}</div>`;
}

const zeile = (name, wert, unter = '', klasse = '') => `<div class="ub-zeile${klasse}"><span class="ub-name">${esc(name)}${unter ? `<small>${esc(unter)}</small>` : ''}</span><b class="ub-wert">${wert}</b></div>`;
const box = (inhalt) => `<div class="ub-box">${inhalt}</div>`;
const titel = (text) => `<h3 class="abschnitt ub-titel">${esc(text)}</h3>`;

// ---------- Reiter Durchlauf ----------
function durchlaufHtml(zustand) {
  const D = TEXTE.uebersicht.durchlauf;
  const i = durchlaufInfo(zustand, Date.now());
  const f = i.fortschritt;
  const bereit = f.platz > 0 && f.stufe >= f.ziel;
  const prestige = f.platz > 0 ? (bereit ? D.prestigeBereit : D.prestigeNoch(f.platz, f.stufe, f.ziel)) : D.prestigeKeinPlatz;
  const anteil = f.platz > 0 && f.ziel > 0 ? Math.min(1, f.stufe / f.ziel) : 0;
  const pruefungen = i.pruefungen.length
    ? i.pruefungen.map((p) => `<div class="ub-zeile"><span class="ub-symbol">${PRUEFUNG_SYMBOLE[p.art] || ''}</span><span class="ub-name">${esc(TEXTE.pruefungen.namen[p.id] || p.id)}<small>${esc(TEXTE.pruefungen.wirkungKurz(p))}</small></span></div>`).join('')
    : `<div class="ub-zeile"><span class="ub-name">${esc(D.keinePruefungen)}</span></div>`;
  const gaben = i.gaben.length
    ? i.gaben.map((g) => `<div class="ub-zeile"><span class="ub-symbol">${PRUEFUNG_SYMBOLE[g.art] || ''}</span><span class="ub-name">${esc(ministryName(g.ministry))}<small>${esc(TEXTE.pruefungen.gabeKurz({ art: g.art }, g.staerke))}</small></span></div>`).join('')
    : `<div class="ub-zeile"><span class="ub-name">${esc(D.keineGaben)}</span></div>`;
  return `${box(
    zeile(D.prestiges, `${SYMBOLE.prestige} ${zahl(i.prestiges)}`)
    + (i.dauerSek > 0 ? zeile(D.dauer, esc(dauer(i.dauerSek))) : '')
    + zeile(D.spendenSek, `${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(i.spendenSek)))}`))}
    ${titel(D.prestigeTitel)}
    ${box(`${zeile(prestige, '')}<div class="balken ub-balken"><div style="width:${prozent(anteil)}%"></div></div>`)}
    ${titel(D.belohnungTitel)}
    ${box(zeile(D.segen, `${SYMBOLE.segen} ${zahl(i.segen)}`) + zeile(D.karten, `${SYMBOLE.karten} ${zahl(i.karten)}`))}
    ${titel(D.pruefungenTitel)}${box(pruefungen)}
    ${titel(D.gabenTitel)}${box(gaben)}`;
}

// ---------- Reiter Boni ----------
function quellenHtml(b, art) {
  const B = TEXTE.uebersicht.boni;
  const M = TEXTE.uebersicht.mal;
  let html = '';
  for (const q of b.charaktere) {
    const unter = [B.art[q.art] || '', q.familie > 1 ? B.familie : ''].filter(Boolean).join(' · ');
    html += zeile(q.art === 'licht' ? TEXTE.ichbin.name : charName(q.id), esc(M(faktorKurz(q.faktor))), unter);
  }
  for (const p of b.pruefungen) html += zeile(TEXTE.pruefungen.namen[p.id] || p.id, esc(M(faktorKurz(p.faktor))), '', p.faktor < 1 ? ' ub-malus' : '');
  for (const g of b.gaben) html += zeile(B.gabe(ministryName(g.ministry)), esc(M(faktorKurz(g.faktor))));
  return `${titel(art === 'spenden' ? B.spendenTitel : B.tempoTitel)}${box((html || zeile(B.keine, '')) + zeile(B.gesamt, esc(M(faktorKurz(b.gesamt))), '', ' ub-summe'))}`;
}

function ministryZeileHtml(e) {
  const B = TEXTE.uebersicht.boni;
  const a = aussehenFuer(e.ministry.id);
  const unter = [B.stufe(e.stufe), e.automatisch ? B.anteil(prozent(e.anteil)) : B.ohneAuto].join(' · ');
  return `<button class="zeile spenden-zeile ub-ministry" style="--farbe:${a.dach}" data-karte-ministry="${esc(e.ministry.id)}">
    ${a.symbol ? `<span class="z-symbol">${a.symbol}</span>` : ''}
    <div class="z-text"><b>${esc(e.ministry.name)}</b><span>${esc(unter)}</span>
      <span class="ub-chips"><i>${esc(B.spenden(faktorKurz(e.spendenFaktor)))}</i><i>${esc(B.tempo(faktorKurz(e.tempo)))}</i><i>${esc(B.dauer(dauer(e.dauerSek)))}</i><i>${esc(B.platz(faktorKurz(e.platz)))}</i></span></div>
    <span class="sz-wert">${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(e.proSek)))}</span></button>`;
}

function boniHtml(zustand) {
  const B = TEXTE.uebersicht.boni;
  const zeilen = ministryBoni(zustand);
  return `${quellenHtml(spendenBoni(zustand), 'spenden')}${quellenHtml(tempoBoni(zustand), 'tempo')}
    ${titel(B.ministriesTitel)}
    ${zeilen.length ? zeilen.map(ministryZeileHtml).join('') : `<div class="zeile"><div class="z-text"><b>${esc(B.keineMinistries)}</b></div></div>`}`;
}

// ---------- Reiter Offline ----------
function offlineHtml(zustand) {
  const O = TEXTE.uebersicht.offline;
  const M = TEXTE.uebersicht.mal;
  const i = offlineInfo(zustand);
  const hirte = i.hirte.length
    ? i.hirte.map((q) => zeile(O.hirte(charName(q.id)), esc(M(faktorKurz(q.faktor))))).join('')
    : zeile(O.keinHirte, esc(M('1')));
  const gabenZeilen = i.pruefungen.map((p) => zeile(TEXTE.pruefungen.namen[p.id] || p.id, esc(M(faktorKurz(p.faktor))), '', p.faktor < 1 ? ' ub-malus' : '')).join('')
    + i.gabenListe.map((g) => zeile(TEXTE.uebersicht.boni.gabe(ministryName(g.ministry)), esc(M(faktorKurz(g.faktor))))).join('');
  const h = TEXTE.uebersicht.stunden;
  const p = TEXTE.uebersicht.prozent;
  const zeit = zeile(O.zeitGrund, esc(h(i.stundenGrund)))
    + (i.hirte.length ? i.hirte.map((q) => zeile(O.zeitHirte(charName(q.id)), esc(`+${h(i.stundenHirte)}`))).join('') : '')
    + i.stundenGaben.map((g) => zeile(TEXTE.uebersicht.boni.gabe(ministryName(g.ministry)), esc(`+${h(g.stunden)}`))).join('') // ab 1.32.1
    + zeile(O.zeitGesamt, esc(h(i.stunden)), '', ' ub-summe');
  return `<p class="ub-hinweis">${esc(O.erklaerung)}</p>
    ${titel(O.anteil)}
    ${box(zeile(O.grund, esc(pct(i.grund))) + hirte + (gabenZeilen || zeile(O.gaben, esc(M('1'))))
      + zeile(O.deckel, esc(p(Math.round(i.deckel * 1000) / 10)), i.gedeckelt ? O.gedeckelt : '')
      + zeile(O.anteil, esc(pct(i.anteil)), '', ' ub-summe'))}
    ${titel(O.zeitTitel)}${box(zeit)}
    ${titel(O.ohneTitel)}
    ${box(zeile(O.ohneAnteil, esc(pct(i.ohneHirte))) + zeile(O.ohneZeit, esc(h(i.stundenOhneHirte))))}
    <p class="ub-hinweis">${esc(O.hirteHinweis)}</p>`;
}

export function uebersichtHtml(zustand) {
  const T = TEXTE.uebersicht;
  const inhalt = aktiv === 'boni' ? boniHtml(zustand) : aktiv === 'offline' ? offlineHtml(zustand) : durchlaufHtml(zustand);
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.spenden} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${reiterHtml()}
    <div class="ub-inhalt">${inhalt}</div>`;
}
