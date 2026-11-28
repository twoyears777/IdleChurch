// ANSICHT: Ministry-Karte und Charakter-Karte (Mitarbeiter) als Fenster von unten.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { mitarbeiterFuer } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE } from '../../design/aussehen.js';
import { ertragProSekunde, naechsterBonus, vorherigerBonus, mitarbeiterBoni } from '../logik/formeln.js';
import { dauer, ertrag, mitarbeiterLevel, kartenPreis, KARTEN_ARTEN } from '../logik/spiel.js';
import { zahl, sekunden, faktor, esc } from './format.js';

let offen = null; // { art: 'ministry'|'charakter', daten, blatt, hg, html }

export function schliessen() {
  if (!offen) return;
  offen.hg.remove();
  offen.blatt.remove();
  offen = null;
}

function fenster(ebene, art, daten, farbe, aktionen) {
  schliessen();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  hg.addEventListener('click', schliessen);
  const blatt = document.createElement('div');
  blatt.className = 'blatt';
  blatt.style.setProperty('--farbe', farbe);
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen')) return schliessen();
    const upgrade = e.target.closest('[data-upgrade]');
    if (upgrade && !upgrade.disabled) aktionen.karteVerbessern(daten, upgrade.dataset.upgrade);
    const ma = e.target.closest('[data-mitarbeiter]');
    if (ma) aktionen.charakterOeffnen(mitarbeiterFuer(daten.id));
  });
  ebene.append(hg, blatt);
  offen = { art, daten, hg, blatt, html: '' };
}

export function ministryKarteOeffnen(ebene, ministry, zustand, aktionen) {
  fenster(ebene, 'ministry', ministry, aussehenFuer(ministry.id).dach, aktionen);
  kartenAktualisieren(zustand);
}

export function charakterKarteOeffnen(ebene, mitarbeiter, zustand, aktionen) {
  fenster(ebene, 'charakter', mitarbeiter, mitarbeiterAussehen(mitarbeiter.id).farbe, aktionen);
  kartenAktualisieren(zustand);
}

function punkte(anzahl, an) {
  let s = '<div class="punkte">';
  for (let i = 0; i < anzahl; i++) s += `<i class="${i < an ? 'an' : ''}"></i>`;
  return s + '</div>';
}

function ministryHtml(m, zustand) {
  const T = TEXTE.karte;
  const l = zustand.lauf.ministries[m.id];
  const k = zustand.dauerhaft.karten[m.id];
  const stufe = Math.max(l.stufe, 1);
  const naechster = naechsterBonus(l.stufe);
  const vorher = vorherigerBonus(l.stufe);
  const anteil = Math.max(0, Math.min(1, (l.stufe - vorher) / (naechster - vorher)));
  const maLevel = mitarbeiterLevel(zustand, m.id);
  const ma = mitarbeiterFuer(m.id);

  let upgrades = '';
  for (const art of KARTEN_ARTEN) {
    const kosten = kartenPreis(m, k, art);
    const fertig = kosten === null;
    const genug = !fertig && zustand.dauerhaft.segen >= kosten;
    upgrades += `
      <div class="zeile">
        <span class="z-symbol">${SYMBOLE[art]}</span>
        <div class="z-text"><b>${esc(TEXTE.upgrades[art].titel)}</b><span>${esc(TEXTE.upgrades[art].text)}</span>${punkte(m.karte[art].length, k[art] || 0)}</div>
        <button class="segen-knopf ${fertig ? 'fertig' : ''}" data-upgrade="${art}" ${fertig || !genug ? 'disabled' : ''}>
          ${fertig ? esc(T.ausgebaut) : SYMBOLE.segen + ' ' + zahl(kosten)}</button>
      </div>`;
  }

  let maZeile = '';
  if (ma) {
    const a = mitarbeiterAussehen(ma.id);
    const status = l.automatisch
      ? esc(T.laeuftAutomatisch)
      : `${esc(T.automatisierenKostet)} ${SYMBOLE.spenden} ${zahl(m.automatisierenKosten)}`;
    maZeile = maLevel > 0
      ? `<button class="zeile" data-mitarbeiter>
          <span class="z-symbol">${a.bild}</span>
          <div class="z-text"><b>${esc(ma.name)} · ${esc(TEXTE.charakter.level(maLevel))}</b><span>${status}</span></div>
          <span class="pfeil">›</span></button>`
      : `<div class="zeile"><span class="z-symbol">${a.bild}</span>
          <div class="z-text"><b>${esc(ma.name)}</b><span>${esc(T.keinMitarbeiter)}</span></div></div>`;
  }

  return `
    <div class="karte-kopf">
      <div class="karte-bild">${aussehenFuer(m.id).symbol}</div>
      <div><h2 class="karte-titel">${esc(m.name)}</h2>
        <div class="karte-unter">${esc(T.ministryNr(m.nr, MINISTRIES.length))} · ${esc(l.stufe > 0 ? TEXTE.welt.stufe(l.stufe) : TEXTE.welt.nochNichtGebaut)}</div></div>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button>
    </div>
    <div class="werte">
      <div class="wert-box"><span>${esc(T.spendenProDurchlauf)}</span><b>${SYMBOLE.spenden} ${zahl(ertrag(zustand, m, stufe))}</b></div>
      <div class="wert-box"><span>${esc(T.dauer)}</span><b>${sekunden(dauer(zustand, m))}</b></div>
      <div class="wert-box"><span>${esc(T.proSekunde)}</span><b>${SYMBOLE.spenden} ${zahl(ertragProSekunde(m, stufe, k, maLevel))}</b></div>
      <div class="wert-box"><span>${esc(T.naechsterBonus)}</span><b>${esc(T.naechsterBonusWert(naechster))}</b>
        <div class="balken"><div style="width:${Math.round(anteil * 100)}%"></div></div></div>
    </div>
    ${ma ? `<h3 class="abschnitt">${esc(T.mitarbeiter)}</h3>${maZeile}` : ''}
    <h3 class="abschnitt">${esc(T.verbessern)}</h3>${upgrades}`;
}

function charakterHtml(ma, zustand) {
  const T = TEXTE.charakter;
  const a = mitarbeiterAussehen(ma.id);
  const ministry = MINISTRIES.find((m) => m.id === ma.ministry);
  const level = mitarbeiterLevel(zustand, ma.ministry) || REGELN.mitarbeiterStartLevel;
  const jetzt = mitarbeiterBoni(level);
  const naechstes = level < REGELN.mitarbeiterMaxLevel ? mitarbeiterBoni(level + 1) : null;
  let ausblick = `<div class="zeile"><div class="z-text"><b>${esc(T.maxLevel)}</b></div></div>`;
  if (naechstes) {
    const mehrErtrag = naechstes.ertrag !== jetzt.ertrag;
    ausblick = `<div class="zeile"><span class="z-symbol">${mehrErtrag ? SYMBOLE.ausstattung : SYMBOLE.tempo}</span>
      <div class="z-text"><b>${esc(T.naechstesLevel(level + 1))}</b>
      <span>${esc(mehrErtrag ? T.ertrag : T.tempo)} ${esc(T.faktor(faktor(mehrErtrag ? naechstes.ertrag / jetzt.ertrag : naechstes.tempo / jetzt.tempo)))}</span></div></div>`;
  }
  return `
    <div class="karte-kopf"><button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button></div>
    <div class="charakter-bild">${a.bild}</div>
    <h2 class="charakter-name">${esc(ma.name)}</h2>
    <div class="charakter-unter">${esc(T.zustaendig(ministry ? ministry.name : ''))}</div>
    <span class="level-marke">${esc(T.level(level))}</span>
    <h3 class="abschnitt">${esc(T.boni)}</h3>
    <div class="werte">
      <div class="wert-box"><span>${esc(T.ertrag)}</span><b>${esc(T.faktor(faktor(jetzt.ertrag)))}</b></div>
      <div class="wert-box"><span>${esc(T.tempo)}</span><b>${esc(T.faktor(faktor(jetzt.tempo)))}</b></div>
    </div>
    ${ausblick}`;
}

export function kartenAktualisieren(zustand) {
  if (!offen) return;
  const html = offen.art === 'ministry' ? ministryHtml(offen.daten, zustand) : charakterHtml(offen.daten, zustand);
  if (html !== offen.html) {
    offen.html = html;
    offen.blatt.innerHTML = html;
  }
}
