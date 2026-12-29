// LOGIK: Gesamtwirkung für „Bonus und Malus“ im Prestige-Fenster (ab 0.40.1, Wunsch Lukas: oben nur, was insgesamt wirkt).
// Bonus = Gaben je Art zusammengerechnet + Charaktere, die auf ALLE Ministries wirken + Prestige-Bonus.
// Malus = Prüfungen (je Art höchstens eine, siehe js/inhalte/pruefungen.js). Kein HTML, keine Texte.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { alleMinistriesFaktor } from './formeln.js';
import { aktiverCharakter } from './charakterauswahl.js';
import { familienFaktor } from './familie.js'; // ab 0.62.0
import { aktiveGaben, aktivePruefungen, gabeSpendenFaktor } from './pruefungen.js';
import { alleFaktor, prestigeBonus } from './spiel.js';

// Gaben-Arten, die sich addieren (Rest multipliziert sich, wie in js/logik/pruefungen.js)
const SUMME = new Set(['quests', 'bonusKarten', 'prestigeKarten', 'bonusSegen', 'offlineStunden', 'rueckenwind']); // letzte zwei ab 1.33.0
const REIHE = ['spenden', 'geschwindigkeit', 'rueckenwind', 'offline', 'offlineStunden', 'kosten', 'auto', 'abklingen', 'tempo', 'pfarrer', 'karren', 'bonusKarten', 'quests', 'bonusSegen', 'prestigeKarten'];
const rund = (x) => Math.round(x * 1000) / 1000;

// Faktor der Charaktere mit einer Eigenschaft, die auf alle Ministries wirkt (alleGeschwindigkeit: Ester, offlineBonus: Hirte)
function charakterFaktor(zustand, feld) {
  let f = 1;
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id);
    if (e && c[feld]) f *= alleMinistriesFaktor(c[feld], e.level) * familienFaktor(zustand, c.id); // ab 0.62.0: Familien-Bonus (Mirjam)
  }
  return f;
}

// [{ art, staerke, karrenSegen }] – nur, was gerade etwas bringt; prestige = Anteil (0,04 = +4 %)
export function bonusGesamt(zustand) {
  const werte = {};
  for (const g of aktiveGaben(zustand)) {
    // ab 1.33.0: Gaben, die Spenden geben (auch Jüngerschaftsschule und Gemeindegarten), zählen zusammen als 'spenden'
    const spenden = gabeSpendenFaktor(zustand, g);
    const art = spenden !== 1 || g.gabe.art === 'ernte' ? 'spenden' : g.gabe.art;
    const staerke = art === 'spenden' ? spenden : g.staerke;
    const w = werte[art] || (werte[art] = { art, staerke: SUMME.has(art) ? 0 : 1, karrenSegen: 0 });
    w.staerke = SUMME.has(art) ? w.staerke + staerke : w.staerke * staerke;
    if (art === 'karren') w.karrenSegen += g.gabe.karrenSegen || 0;
  }
  const mal = (art, f) => {
    if (Math.abs(f - 1) < 0.0005) return;
    const w = werte[art] || (werte[art] = { art, staerke: 1, karrenSegen: 0 });
    w.staerke *= f;
  };
  mal('spenden', alleFaktor(zustand));
  mal('geschwindigkeit', charakterFaktor(zustand, 'alleGeschwindigkeit'));
  mal('offline', charakterFaktor(zustand, 'offlineBonus'));
  const liste = REIHE.filter((a) => werte[a]).map((a) => ({ ...werte[a], staerke: rund(werte[a].staerke) }))
    .filter((w) => (SUMME.has(w.art) ? w.staerke > 0 : w.staerke !== 1 || w.karrenSegen > 0));
  return { liste, prestige: prestigeBonus(zustand) };
}

// Prüfungen des Durchlaufs (Objekte aus js/inhalte/pruefungen.js)
export const malusGesamt = (zustand) => aktivePruefungen(zustand);
