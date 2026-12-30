// ANSICHT: Kleine Karten (Ministry/Charakter) und das Gerüst der großen Sammelkarte.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, seltenheitAussehen, kartenRahmen, kartenBildMinistry, kartenBildCharakter, kartenFullart } from '../../../design/aussehen.js';
import { kartenStand } from '../../logik/karten.js';
import { gebaeudeSvg } from '../../../design/gebaeude.js';
import { levelRahmen, ministryLookStufe } from '../../logik/formeln.js';
import { esc, prozent } from '../format.js';
import { abzeichen, rahmenAttr } from './hilfen.js';

// Kleiner Kartenbalken unter einer Karte in der Übersicht (ab 0.8.0)
function miniBalken(stand) {
  if (!stand) return '';
  const T = TEXTE.sammlung;
  const text = stand.hoechstes ? T.kartenMax(stand.anzahl) : T.karten(stand.anzahl, stand.noetig);
  return `<span class="sk-karten ${stand.voll ? 'voll' : ''} ${stand.hoechstes ? 'max' : ''}">
    <span class="skk-balken"><i style="width:${prozent(stand.anteil)}%"></i></span><b>${esc(text)}</b></span>`;
}

// k = { daten, art, farbe, bildHtml, name, level, seltenheit, rahmenArt, stand, plus, nr }
// plus = Anzahl neuer Karten (Belohnung), nr = Reihenfolge fürs Aufdecken
function miniKarte(k) {
  const stufe = k.seltenheit || 'gewoehnlich';
  const r = rahmenAttr(k.rahmenArt, stufe, k.id);
  const aufdecken = k.nr !== undefined ? ` aufdecken" style="--i:${k.nr}` : '';
  // ab 0.16.0: neu freigeschaltete Karte groß mit Lichtstrahlen und Banner „Neue Karte!“
  const neu = k.neu && k.nr !== undefined && !k.abzeichenNeu; // ab 0.22.0: in der Belohnung nur Abzeichen, die große Karte kommt als Overlay
  return `<div class="sk-zelle${neu ? ' neu-karte' : ''}${aufdecken}">${neu ? `<span class="neu-strahlen" aria-hidden="true"></span><span class="neu-banner">${esc(TEXTE.belohnung.neueKarte)}</span>` : ''}<button class="sammel-karte tcg-mini ${k.art} selten-${esc(stufe)} lr-${levelRahmen(k.level)}${r.klasse}" data-seltenheit="${esc(stufe)}" style="--farbe:${k.farbe}${r.stil}" ${k.daten}>${k.fullart || ''}
    ${k.stand?.bereit ? abzeichen() : ''}${k.plus ? `<span class="sk-plus">${esc(TEXTE.belohnung.plus(k.plus))}</span>` : ''}${k.neu && !neu ? `<span class="sk-neu">${esc(TEXTE.belohnung.neu)}</span>` : ''}
    <span class="sk-name">${esc(k.name)}</span><span class="sk-bild">${k.bildHtml}</span>
    <span class="sk-fuss"><span class="sk-info">${esc(TEXTE.sammlung.level(k.level))}</span>
      <span class="tcg-selten"><i>${seltenheitAussehen(stufe).symbol}</i></span></span></button>${miniBalken(k.stand)}</div>`;
}

// Kleine Ministry- bzw. Charakter-Karte mit aktuellem Stand
export function ministryMini(zustand, m, extra = {}) {
  const a = aussehenFuer(m.id);
  const k = zustand.dauerhaft.karten[m.id];
  const mitRahmen = !!kartenRahmen('ministry', m.seltenheit || 'gewoehnlich');
  return miniKarte({
    daten: `data-karte-ministry="${esc(m.id)}"`, art: 'ministry-karte', farbe: a.dach,
    // 1.15.2 (Hotfix Feedback #25): epische Karte zeigt das Full-Art – verstecktes Gebäude-/Hintergrundbild weglassen (Speicher)
    bildHtml: m.seltenheit === 'episch' ? '' : mitRahmen ? kartenBildMinistry(m.id, gebaeudeSvg(a, true, ministryLookStufe(k.level || 1)?.datei ?? null, true), true) : a.symbol, // ab 1.18.0: kleine Kopien (assets/vorschau/)
    name: m.name, level: k.level || 1, seltenheit: m.seltenheit, rahmenArt: 'ministry',
    fullart: m.seltenheit === 'episch' ? kartenFullart(m.id, 'episch', 'ministry') : '', // ab 1.12.0 (Jüngerschaftsschule)
    stand: kartenStand(zustand, 'ministry', m.id), ...extra,
  });
}

export function charakterMini(zustand, ma, extra = {}) {
  const a = mitarbeiterAussehen(ma.id);
  const stufe = ma.seltenheit || 'gewoehnlich';
  return miniKarte({
    daten: `data-karte-charakter="${esc(ma.id)}"`, art: 'charakter', farbe: a.farbe,
    bildHtml: kartenRahmen('charakter', stufe) ? kartenBildCharakter(ma.id, ma.ministry, stufe, true) : a.bild, // ab 1.18.0: kleine Kopien (assets/vorschau/)
    name: ma.name, level: zustand.dauerhaft.mitarbeiter[ma.id]?.level || 1, seltenheit: ma.seltenheit, rahmenArt: 'charakter', id: ma.id,
    fullart: stufe === 'episch' || stufe === 'legendaer' ? kartenFullart(ma.id, stufe) : '', // ab 0.32.0, legendaer ab 0.53.0
    stand: kartenStand(zustand, 'charakter', ma.id), ...extra,
  });
}

// Trades (ab 0.32.0): kleine Karte wie im Karten-Shop, ohne Balken und nicht antippbar (js/ansicht/trade.js)
export function kleineKarteHtml(zustand, art, id) {
  const extra = { daten: 'tabindex="-1"', stand: null };
  if (art === 'ministry') { const m = MINISTRIES.find((x) => x.id === id); return m ? ministryMini(zustand, m, extra) : ''; }
  const ma = charakterFuer(id);
  return ma ? charakterMini(zustand, ma, extra) : '';
}

// Gerüst einer Sammelkarte: Kopf, Bildfenster, Typ-Zeile, Effekte, Fußzeile
// abzeichen (ab 0.24.0): kleines Abzeichen oben auf der Karte, z. B. „Weihnachten 2026“ bei Event-Charakteren
// fullart (ab 0.32.0, epische Karten): Bild-Ebene über die ganze Karte hinter Rahmen und Text (design/aussehen.js → kartenFullart)
export function tcgKarte({ art, klasse, name, level, bildHtml, typ, effekte, nr, gesamt, seltenheit, rahmenArt = null, abzeichen = '', faehigkeit = '', fullart = '', id = null }) {
  const stufe = seltenheit || 'gewoehnlich';
  const r = rahmenAttr(rahmenArt, stufe, id);
  return `<div class="tcg-karte ${klasse} selten-${esc(stufe)} lr-${levelRahmen(level)}${r.klasse}${fullart ? ' mit-fullart' : ''}" data-seltenheit="${esc(stufe)}" ${r.stil ? `style="${r.stil.slice(1)}"` : ''}>${fullart}${abzeichen ? `<span class="tcg-abzeichen">${esc(abzeichen)}</span>` : ''}<div class="tcg-innen">
    <div class="tcg-kopf"><div class="tcg-kopf-text"><span class="tcg-art">${esc(art)}</span>
      <h2 class="tcg-name">${esc(name)}</h2></div>
      <span class="tcg-level"><small>${esc(TEXTE.tcg.levelKurz)}</small>${level}</span></div>
    <div class="tcg-bild">${bildHtml}</div>
    <div class="tcg-typ">${typ}</div>
    <div class="tcg-effekte">${faehigkeit ? `<div class="tcg-faehigkeit${faehigkeit.length > 26 ? ' lang' : ''}">${esc(faehigkeit)}</div>` : ''}${effekte}</div>
    <div class="tcg-fuss"><span>${nr > 0 ? esc(TEXTE.tcg.nummer(nr, gesamt)) : ''}</span>
      <span class="tcg-selten"><i>${seltenheitAussehen(stufe).symbol}</i>${esc(TEXTE.seltenheit[stufe] || '')}</span></div>
  </div></div>`;
}
