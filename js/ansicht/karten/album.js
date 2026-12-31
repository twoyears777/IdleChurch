// ANSICHT: Sammelalbum (ab 0.37.0, Wunsch Lukas „Kartenübersicht übersichtlicher, Lust aufs Sammeln“; Aufbau Vorschlag Claude).
// Kompakte Kacheln statt großer Karten, Kopf mit Fortschrittsring und Sammler-Ziel, Gruppen je Seltenheit,
// fehlende Karten als Schattenriss. Antippen einer Kachel öffnet wie bisher die große Karte.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { aussehenFuer, mitarbeiterAussehen, seltenheitAussehen, kartenBildMinistry, kartenBildCharakter, SYMBOLE, ERFOLG_AUSSEHEN } from '../../../design/aussehen.js';
import { gebaeudeSvg } from '../../../design/gebaeude.js';
import { ministryLookStufe } from '../../logik/formeln.js';
import { kartenStand } from '../../logik/karten.js';
import { erfolgFuer, erfolgStand } from '../../logik/erfolge.js';
import { esc, prozent } from '../format.js';
import { abzeichen } from './hilfen.js';

// e = { art: 'ministry'|'charakter', id, name, seltenheit, frei, level }
function kachelBild(zustand, e) {
  if (e.art === 'ministry') {
    const a = aussehenFuer(e.id);
    const look = ministryLookStufe(e.frei ? e.level : 1)?.datei ?? null;
    return kartenBildMinistry(e.id, gebaeudeSvg(a, true, look, true), true); // ab 1.17.2: kleine Kopien (Hotfix iPhone-Abstürze)
  }
  return kartenBildCharakter(e.id, e.ministry, e.seltenheit || 'gewoehnlich', true);
}

function kachelFarbe(e) {
  return e.art === 'ministry' ? aussehenFuer(e.id).dach : mitarbeiterAussehen(e.id).farbe;
}

// Eine Kachel: gefunden (antippbar, Level, Balken) oder fehlend (Schattenriss mit „?“)
export function albumKachel(zustand, e) {
  const T = TEXTE.sammlung;
  const stufe = e.seltenheit || 'gewoehnlich';
  const bildHtml = kachelBild(zustand, e);
  if (!e.frei) {
    return `<div class="album-kachel fehlt selten-${esc(stufe)}" role="img" aria-label="${esc(T.fehltName(e.name))}">
      <span class="ak-bild">${bildHtml}<span class="ak-frage" aria-hidden="true">${esc(T.fehltFrage)}</span></span>
      <span class="ak-name">${esc(e.name)}</span><span class="ak-fuss"><span class="ak-zahl">${esc(T.fehlt)}</span></span></div>`;
  }
  const s = kartenStand(zustand, e.art, e.id);
  const daten = e.art === 'ministry' ? `data-karte-ministry="${esc(e.id)}"` : `data-karte-charakter="${esc(e.id)}"`;
  const zahl = !s ? '' : s.hoechstes ? T.max : T.karten(s.anzahl, s.noetig);
  const zustandKlasse = s?.bereit ? ' bereit' : s?.hoechstes ? ' max' : '';
  return `<button class="album-kachel selten-${esc(stufe)}${zustandKlasse}" style="--farbe:${kachelFarbe(e)}" ${daten}
      aria-label="${esc(`${e.name}, ${T.level(e.level)}, ${TEXTE.seltenheit[stufe] || ''}`)}">
    <span class="ak-bild">${bildHtml}</span>
    <span class="ak-level" aria-hidden="true">${e.level}</span>${s?.bereit ? abzeichen() : ''}
    <span class="ak-name">${esc(e.name)}</span>
    <span class="ak-fuss"><span class="ak-balken"><i style="width:${prozent(s ? s.anteil : 0)}%"></i></span><span class="ak-zahl">${esc(zahl)}</span></span>
  </button>`;
}

// Reiter Ministries | Charaktere mit Zähler
export function albumReiter(aktiv, zaehler) {
  const T = TEXTE.sammlung;
  return `<div class="album-reiter" role="tablist">${['ministry', 'charakter'].map((b) => {
    const an = b === aktiv;
    return `<button class="ar-knopf ${an ? 'aktiv' : ''}" role="tab" aria-selected="${an}" data-sammlung-reiter="${b}">
      <span class="ar-symbol">${b === 'ministry' ? SYMBOLE.ministries : SYMBOLE.charaktere}</span>${esc(T.reiter[b])}<small>${esc(zaehler[b])}</small></button>`;
  }).join('')}</div>`;
}

// Liegt beim Sammler-Ziel eine Belohnung bereit? (ab 1.39.0, dann steht es über den Karten)
export function sammlerOffen(zustand) {
  const erfolg = erfolgFuer('karten');
  return !!erfolg && erfolgStand(zustand, erfolg).offen > 0;
}

// Sammler-Ziel: der Erfolg „Gesammelte Karten“ (zählt Ministries und Charaktere zusammen)
export function sammlerZiel(zustand) {
  const T = TEXTE.sammlung;
  const erfolg = erfolgFuer('karten');
  if (!erfolg) return '';
  const s = erfolgStand(zustand, erfolg);
  const symbol = `<span class="az-symbol">${ERFOLG_AUSSEHEN.karten?.symbol || ''}</span>`;
  if (s.offen > 0) {
    return `<button class="album-ziel abholen" data-erfolg-einsammeln="karten">${symbol}
      <span class="az-text"><b>${esc(T.sammlerAbholen)}</b><small>${esc(TEXTE.erfolge.karten.name)}</small></span>
      <span class="az-segen">${esc(TEXTE.belohnung.plus(s.naechsteBelohnung))}${SYMBOLE.segen}</span></button>`;
  }
  if (s.fertig) return `<div class="album-ziel fertig">${symbol}<span class="az-text"><b>${esc(T.sammlerFertig)}</b></span></div>`;
  return `<button class="az-zeile" data-erfolg-details="karten"><span>${esc(T.sammlerZiel)} ${esc(T.sammlerZielText(s.wert, s.ziel))}</span>
    <span class="az-balken"><i style="width:${prozent(s.anteil)}%"></i></span>
    <span class="az-segen">${esc(TEXTE.belohnung.plus(s.naechsteBelohnung))}${SYMBOLE.segen}</span></button>`;
}

// Fortschritt: Ring (gefunden), Level gesamt, Sammler-Ziel – ab 1.39.0 in einer Tafel unter den Karten (Entwurf B)
export function albumKopf(stand, ziel) {
  const T = TEXTE.sammlung;
  const p = Math.round(stand.anteil * 100);
  return `<div class="album-kopf"><div class="ak-stand">
    <div class="album-ring" style="--anteil:${stand.anteil.toFixed(3)}" role="img" aria-label="${esc(T.gefunden(stand.frei, stand.gesamt))}">
      <span class="ar-innen"><b>${esc(T.prozent(p))}</b></span></div>
    <div class="album-werte">
      <div class="aw-zeile aw-gross">${esc(T.gefunden(stand.frei, stand.gesamt))}</div>
      <div class="aw-zeile">${esc(T.levelGesamt)} ${stand.levelSumme}</div>
    </div>
  </div>${ziel}</div>`;
}

// Seltenheits-Steine als gezeichnete Formen (die Zeichen der Seltenheit gibt es nicht in den Spielschriften – Geräte-Check):
// gewöhnlich = ein Punkt, sonst so viele Rauten wie design/aussehen.js → SELTENHEIT_AUSSEHEN.steine
function steine(stufe) {
  const rauten = seltenheitAussehen(stufe).steine || 0;
  const form = rauten ? 'raute' : 'punkt';
  return `<span class="ag-steine" aria-hidden="true">${`<span class="ag-stein ${form}"></span>`.repeat(Math.max(1, rauten))}</span>`;
}

// Gruppen-Überschrift je Seltenheit: Name, Zähler, kleiner Balken, „Komplett!“
// ab 0.38.0 (Wunsch Lukas): Knopf zum Auf-/Zuklappen der Gruppe, Pfeil rechts (zu = zugeklappt)
export function gruppeKopf(g, zu = false) {
  const T = TEXTE.sammlung;
  const stufe = g.seltenheit;
  const name = TEXTE.seltenheit[stufe] || '';
  return `<button class="album-gruppe selten-${esc(stufe)} ${g.komplett ? 'komplett' : ''} ${zu ? 'zu' : ''}" data-gruppe="${esc(stufe)}"
    aria-expanded="${!zu}" aria-label="${esc(T.gruppeKlappen(name, zu))}">
    <span class="ag-titel">${steine(stufe)}${esc(name)}</span>
    <span class="ag-balken"><i style="width:${prozent(g.gesamt ? g.frei / g.gesamt : 0)}%"></i></span>
    ${g.komplett ? `<span class="ag-komplett">${esc(T.komplett)}</span>` : `<span class="ag-zahl">${esc(T.anzahl(g.frei, g.gesamt))}</span>`}
    <i class="ag-pfeil" aria-hidden="true"></i>
  </button>`;
}
