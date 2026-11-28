// ANSICHT: Ministry-Karte, Charakter-Karte (Mitarbeiter), Karten-Sammlung,
// Spenden-Übersicht und Prestige als Fenster von unten.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { MITARBEITER, mitarbeiterFuer } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE } from '../../design/aussehen.js';
import { ertragProSekunde, naechsterBonus, vorherigerBonus, mitarbeiterBoni } from '../logik/formeln.js';
import { dauer, ertrag, mitarbeiterLevel, spendenProSekunde, karteLevelPreis, mitarbeiterLevelPreis, ministryKarteFrei,
  kannPrestige, prestigeSchwelle, prestigeSegen } from '../logik/spiel.js';
import { aktiveMinistries, anzahlPlaetze } from '../logik/plaetze.js';
import { zahl, sekunden, faktor, esc } from './format.js';

let offen = null; // { art: 'ministry'|'charakter'|'sammlung'|'spenden'|'prestige', daten, verlauf, blatt, hg, html }
// Woher die nächste Karte geöffnet wird (für den Zurück-Knopf). Wird nur gesetzt,
// wenn man aus einem offenen Fenster heraus eine andere Karte öffnet.
let verlaufFuerNaechstes = [];

function weiterOeffnen(aktion, ...werte) {
  verlaufFuerNaechstes = [...offen.verlauf, { art: offen.art, daten: offen.daten }];
  aktion(...werte);
}

function zurueckGehen(aktionen) {
  const verlauf = [...offen.verlauf];
  const ziel = verlauf.pop();
  if (!ziel) return;
  verlaufFuerNaechstes = verlauf;
  if (ziel.art === 'sammlung') aktionen.sammlungOeffnen();
  else if (ziel.art === 'spenden') aktionen.spendenOeffnen();
  else if (ziel.art === 'ministry') aktionen.ministryOeffnen(ziel.daten);
  else if (ziel.art === 'charakter') aktionen.charakterOeffnen(ziel.daten);
}

// Knopf oben links, nur wenn die Karte aus einem anderen Fenster geöffnet wurde
function zurueckKnopf() {
  const ziel = offen && offen.verlauf[offen.verlauf.length - 1];
  if (!ziel) return '';
  const name = ziel.art === 'sammlung' ? TEXTE.sammlung.titel
    : ziel.art === 'spenden' ? TEXTE.spendenUebersicht.titel : ziel.daten.name;
  return `<button class="zurueck" data-zurueck>${SYMBOLE.zurueck} ${esc(TEXTE.navigation.zurueckZu(name))}</button>`;
}

export function schliessen() {
  if (!offen) return;
  offen.hg.remove();
  offen.blatt.remove();
  offen = null;
}

function fenster(ebene, art, daten, farbe, aktionen) {
  const verlauf = verlaufFuerNaechstes;
  verlaufFuerNaechstes = [];
  schliessen();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  hg.addEventListener('click', schliessen);
  const blatt = document.createElement('div');
  blatt.className = 'blatt';
  blatt.style.setProperty('--farbe', farbe);
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen')) return schliessen();
    if (e.target.closest('[data-zurueck]')) return zurueckGehen(aktionen);
    const hoch = e.target.closest('[data-aufsteigen]');
    if (hoch && !hoch.disabled) {
      if (art === 'ministry') aktionen.karteAufsteigen(daten);
      else if (art === 'charakter') aktionen.mitarbeiterAufsteigen(daten);
    }
    const pr = e.target.closest('[data-prestige]');
    if (pr && !pr.disabled) return aktionen.prestige();
    const ma = e.target.closest('[data-mitarbeiter]');
    if (ma) weiterOeffnen(aktionen.charakterOeffnen, mitarbeiterFuer(daten.id));
    const mk = e.target.closest('[data-karte-ministry]');
    if (mk) weiterOeffnen(aktionen.ministryOeffnen, MINISTRIES.find((m) => m.id === mk.dataset.karteMinistry));
    const ck = e.target.closest('[data-karte-charakter]');
    if (ck) weiterOeffnen(aktionen.charakterOeffnen, MITARBEITER.find((m) => m.id === ck.dataset.karteCharakter));
  });
  ebene.append(hg, blatt);
  offen = { art, daten, verlauf, hg, blatt, html: '' };
}

export function ministryKarteOeffnen(ebene, ministry, zustand, aktionen) {
  fenster(ebene, 'ministry', ministry, aussehenFuer(ministry.id).dach, aktionen);
  kartenAktualisieren(zustand);
}

export function charakterKarteOeffnen(ebene, mitarbeiter, zustand, aktionen) {
  fenster(ebene, 'charakter', mitarbeiter, mitarbeiterAussehen(mitarbeiter.id).farbe, aktionen);
  kartenAktualisieren(zustand);
}

export function sammlungOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'sammlung', null, '', aktionen);
  kartenAktualisieren(zustand);
}

export function spendenOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'spenden', null, '', aktionen);
  kartenAktualisieren(zustand);
}

export function prestigeOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'prestige', null, '', aktionen);
  kartenAktualisieren(zustand);
}

function prestigeHtml(zustand) {
  const T = TEXTE.prestige;
  const geht = kannPrestige(zustand);
  const knopf = geht
    ? `<button class="segen-knopf prestige-knopf" data-prestige>${esc(T.knopf)}</button>`
    : `<div class="zeile"><div class="z-text"><b>${esc(T.abKontostand)}</b></div>
        <span class="sz-wert">${SYMBOLE.spenden} ${zahl(prestigeSchwelle(zustand))}</span></div>`;
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button></div>
    <div class="karte-unter">${esc(T.bisher(zustand.dauerhaft.prestige))}</div>
    <p class="prestige-text">${esc(T.text(anzahlPlaetze()))}</p>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.segen}</span>
      <div class="z-text"><b>${esc(T.bekommst)}</b></div>
      <span class="sz-wert">${SYMBOLE.segen} +${zahl(prestigeSegen(zustand))}</span></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.zuruecksetzen}</span>
      <div class="z-text"><b>${esc(T.zurueckgesetzt)}</b><span>${esc(T.zurueckgesetztWas)}</span></div></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.karten}</span>
      <div class="z-text"><b>${esc(T.bleibt)}</b><span>${esc(T.bleibtWas)}</span></div></div>
    ${knopf}`;
}

function spendenHtml(zustand) {
  const T = TEXTE.spendenUebersicht;
  const { summe, liste } = spendenProSekunde(zustand, aktiveMinistries(zustand));
  const zeilen = liste.map((e) => {
    const a = aussehenFuer(e.ministry.id);
    const prozent = Math.round(e.anteil * 100);
    return `<button class="zeile spenden-zeile" style="--farbe:${a.dach}" data-karte-ministry="${esc(e.ministry.id)}">
      <span class="z-symbol">${a.symbol}</span>
      <div class="z-text"><b>${esc(e.ministry.name)}</b><span>${esc(T.stufe(e.stufe))} · ${esc(T.anteil(prozent))}</span>
        <div class="balken"><div style="width:${prozent}%"></div></div></div>
      <span class="sz-wert">${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(e.proSek)))}</span></button>`;
  }).join('');
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.spenden} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button></div>
    <div class="spenden-summe"><span>${esc(T.gesamt)}</span><b>${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(summe)))}</b></div>
    ${liste.length ? zeilen : `<div class="zeile"><div class="z-text"><b>${esc(T.leer)}</b></div></div>`}`;
}

function sammlungHtml(zustand) {
  const T = TEXTE.sammlung;
  const ministries = MINISTRIES.filter((m) => ministryKarteFrei(zustand, m.id));
  const leute = MITARBEITER.filter((ma) => zustand.dauerhaft.mitarbeiter[ma.id]);
  const mKarten = ministries.map((m) => {
    const a = aussehenFuer(m.id);
    const k = zustand.dauerhaft.karten[m.id];
    return `<button class="sammel-karte" style="--farbe:${a.dach}" data-karte-ministry="${esc(m.id)}">
      <span class="sk-bild">${a.symbol}</span><span class="sk-name">${esc(m.name)}</span>
      <span class="sk-info">${esc(T.level(k.level || 1))}</span></button>`;
  }).join('');
  const cKarten = leute.map((ma) => {
    const a = mitarbeiterAussehen(ma.id);
    return `<button class="sammel-karte" style="--farbe:${a.farbe}" data-karte-charakter="${esc(ma.id)}">
      <span class="sk-bild">${a.bild}</span><span class="sk-name">${esc(ma.name)}</span>
      <span class="sk-info">${esc(T.level(zustand.dauerhaft.mitarbeiter[ma.id].level))}</span></button>`;
  }).join('');
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.karten} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button></div>
    <div class="sammlung-kopf"><h3>${esc(T.ministryKarten)}</h3><span class="zaehler">${esc(T.anzahl(ministries.length, MINISTRIES.length))}</span></div>
    <div class="raster">${mKarten}</div>
    <div class="sammlung-kopf"><h3>${esc(T.charakterKarten)}</h3><span class="zaehler">${esc(T.anzahl(leute.length, MITARBEITER.length))}</span></div>
    <div class="raster">${cKarten}</div>`;
}

// Eine Zeile "Nächstes Level": was es bringt und was es kostet (Segen)
function levelZeile(naechstesLevel, bringt, kosten, segen) {
  const L = TEXTE.level;
  if (kosten === null || !bringt) {
    return `<div class="zeile"><span class="z-symbol">${SYMBOLE.level}</span>
      <div class="z-text"><b>${esc(L.hoechstes)}</b></div></div>`;
  }
  const teile = [];
  if (bringt.ertrag && bringt.ertrag !== 1) teile.push(L.ertrag(faktor(bringt.ertrag)));
  if (bringt.tempo && bringt.tempo !== 1) teile.push(L.tempo(faktor(bringt.tempo)));
  const symbol = bringt.ertrag && bringt.ertrag !== 1 ? SYMBOLE.ertrag : SYMBOLE.tempo;
  return `<div class="zeile"><span class="z-symbol">${symbol}</span>
    <div class="z-text"><b>${esc(L.bringt(naechstesLevel))}</b><span>${esc(teile.join(' · '))}</span></div>
    <button class="segen-knopf" data-aufsteigen ${segen >= kosten ? '' : 'disabled'}>${SYMBOLE.segen} ${zahl(kosten)}</button></div>`;
}

function punkte(anzahl, an) {
  let s = '<div class="punkte">';
  for (let i = 0; i < anzahl; i++) s += `<i class="${i < an ? 'an' : ''}"></i>`;
  return s + '</div>';
}

function ministryHtml(m, zustand) {
  const T = TEXTE.karte;
  const imLauf = !!zustand.lauf.ministries[m.id] && m.nr;
  const l = zustand.lauf.ministries[m.id] || { stufe: 0, automatisch: false };
  const k = zustand.dauerhaft.karten[m.id];
  const stufe = Math.max(l.stufe, 1);
  const naechster = naechsterBonus(l.stufe);
  const vorher = vorherigerBonus(l.stufe);
  const anteil = Math.max(0, Math.min(1, (l.stufe - vorher) / (naechster - vorher)));
  const maLevel = mitarbeiterLevel(zustand, m.id);
  const ma = mitarbeiterFuer(m.id);

  const kLevel = k.level || 1;
  const naechstesKL = m.karte.level[kLevel - 1] || null;
  const levelHtml = levelZeile(kLevel + 1, naechstesKL, karteLevelPreis(m, k), zustand.dauerhaft.segen);

  let maZeile = '';
  if (ma) {
    const a = mitarbeiterAussehen(ma.id);
    const status = !imLauf ? esc(T.nichtImLauf) : l.automatisch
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

  return `${zurueckKnopf()}
    <div class="karte-kopf">
      <div class="karte-bild">${aussehenFuer(m.id).symbol}</div>
      <div><h2 class="karte-titel">${esc(m.name)}</h2>
        <div class="karte-unter">${imLauf
    ? `${esc(T.ministryNr(m.nr, anzahlPlaetze()))} · ${esc(l.stufe > 0 ? TEXTE.welt.stufe(l.stufe) : TEXTE.welt.nochNichtGebaut)}`
    : esc(T.nichtImLauf)}</div>
        <span class="level-marke links">${esc(T.level(kLevel))}</span></div>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button>
    </div>
    ${imLauf ? `<div class="werte">
      <div class="wert-box"><span>${esc(T.spendenProDurchlauf)}</span><b>${SYMBOLE.spenden} ${zahl(ertrag(zustand, m, stufe))}</b></div>
      <div class="wert-box"><span>${esc(T.dauer)}</span><b>${sekunden(dauer(zustand, m))}</b></div>
      <div class="wert-box"><span>${esc(T.proSekunde)}</span><b>${SYMBOLE.spenden} ${zahl(ertragProSekunde(m, stufe, k, maLevel))}</b></div>
      <div class="wert-box"><span>${esc(T.naechsterBonus)}</span><b>${esc(T.naechsterBonusWert(naechster))}</b>
        <div class="balken"><div style="width:${Math.round(anteil * 100)}%"></div></div></div>
    </div>` : ''}
    ${ma ? `<h3 class="abschnitt">${esc(T.mitarbeiter)}</h3>${maZeile}` : ''}
    <h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>${levelHtml}`;
}

function charakterHtml(ma, zustand) {
  const T = TEXTE.charakter;
  const a = mitarbeiterAussehen(ma.id);
  const ministry = MINISTRIES.find((m) => m.id === ma.ministry);
  const level = mitarbeiterLevel(zustand, ma.ministry) || REGELN.mitarbeiterStartLevel;
  const jetzt = mitarbeiterBoni(level);
  const naechstes = level < REGELN.mitarbeiterMaxLevel ? mitarbeiterBoni(level + 1) : null;
  const bringt = naechstes ? { ertrag: naechstes.ertrag / jetzt.ertrag, tempo: naechstes.tempo / jetzt.tempo } : null;
  const ausblick = `<h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>`
    + levelZeile(level + 1, bringt, mitarbeiterLevelPreis(level), zustand.dauerhaft.segen);
  return `
    <div class="karte-kopf">${zurueckKnopf()}<button class="schliessen" aria-label="${esc(T.schliessen)}">✕</button></div>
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
  const html = offen.art === 'ministry' ? ministryHtml(offen.daten, zustand)
    : offen.art === 'charakter' ? charakterHtml(offen.daten, zustand)
      : offen.art === 'spenden' ? spendenHtml(zustand)
        : offen.art === 'prestige' ? prestigeHtml(zustand)
          : sammlungHtml(zustand);
  if (html !== offen.html) {
    offen.html = html;
    offen.blatt.innerHTML = html;
  }
}
