// LOGIK: Quests mit Quest-Truhe (ab 0.19.0, Wunsch Lukas 29.11.2026).
// Immer genau eine Quest; sie liegt im Lauf (lauf.quest) und wird deshalb bei jedem Prestige neu gezogen.
// Welche Quest als nächste kommt, merkt sich der dauerhafte Spielstand (dauerhaft.questNr, im Wechsel).
//  lauf.quest = { art, ziel, stand, basisSegen, basisSpenden }
// Gezählt wird auf zwei Arten:
//  - Ereignisse (Stufen, Level up, Truhen, Karren) meldet main.js über questZaehlen().
//  - Segen und Spenden: questPruefen() vergleicht den Kontostand mit dem letzten Stand und zählt nur Zuwachs
//    (Ausgaben setzen nur den Vergleichswert neu).
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/quests.js.
import { QUESTS, QUEST_TRUHE } from '../inhalte/quests.js';
import { kartenGeben, truhenKarten } from './karten.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';

const ARTEN = new Set(QUESTS.map((q) => q.art));

// Schöne Zielzahl: auf 2 gültige Stellen aufrunden (z. B. 12 345 → 13 000), mindestens 1
export function schoeneZahl(wert) {
  if (!(wert > 1)) return 1;
  const stelle = 10 ** Math.max(0, Math.floor(Math.log10(wert)) - 1);
  return Math.ceil(wert / stelle) * stelle;
}

function ertragProSek(zustand) {
  return ertragGesamtProSekunde(zustand, aktiveMinistries(zustand));
}

// Ziel einer Quest-Art beim Ziehen festlegen
export function questZiel(zustand, vorlage, zufall = Math.random) {
  if (vorlage.minuten) return schoeneZahl(ertragProSek(zustand) * vorlage.minuten * 60);
  if (vorlage.zielMin !== undefined) {
    const spanne = vorlage.zielMax - vorlage.zielMin + 1;
    return vorlage.zielMin + Math.min(spanne - 1, Math.floor(zufall() * spanne));
  }
  return vorlage.ziel;
}

// Nächste Quest aus der Liste ziehen (im Wechsel)
export function questZiehen(zustand, zufall = Math.random) {
  const d = zustand.dauerhaft;
  const nr = Math.floor(d.questNr || 0) % QUESTS.length;
  const vorlage = QUESTS[nr];
  d.questNr = (nr + 1) % QUESTS.length;
  zustand.lauf.quest = {
    art: vorlage.art, ziel: questZiel(zustand, vorlage, zufall), stand: 0,
    basisSegen: d.segen, basisSpenden: zustand.lauf.spenden,
  };
  return zustand.lauf.quest;
}

// Sorgt dafür, dass eine gültige Quest da ist (neuer Spielstand, nach Prestige, kaputte Werte).
// true = neu gezogen
export function questSichern(zustand, zufall = Math.random) {
  const q = zustand.lauf.quest;
  const ok = q && typeof q === 'object' && ARTEN.has(q.art)
    && Number.isFinite(q.ziel) && q.ziel > 0 && Number.isFinite(q.stand) && q.stand >= 0;
  if (ok) {
    if (!Number.isFinite(q.basisSegen)) q.basisSegen = zustand.dauerhaft.segen;
    if (!Number.isFinite(q.basisSpenden)) q.basisSpenden = zustand.lauf.spenden;
    return false;
  }
  questZiehen(zustand, zufall);
  return true;
}

export function questFertig(zustand) {
  const q = zustand.lauf.quest;
  return !!q && q.stand >= q.ziel;
}

// Ereignis melden (art wie in QUESTS). Zählt nur, wenn die laufende Quest diese Art hat.
export function questZaehlen(zustand, art, menge = 1) {
  const q = zustand.lauf.quest;
  if (!q || q.art !== art || !(menge > 0)) return false;
  q.stand = Math.min(q.ziel, q.stand + menge);
  return true;
}

// Zuwachs bei Segen und Spenden zählen (bei jeder Anzeige aufrufen)
export function questPruefen(zustand) {
  const q = zustand.lauf.quest;
  if (!q) return;
  const segen = zustand.dauerhaft.segen, spenden = zustand.lauf.spenden;
  if (q.art === 'segen' && segen > q.basisSegen) questZaehlen(zustand, 'segen', segen - q.basisSegen);
  if (q.art === 'spenden' && spenden > q.basisSpenden) questZaehlen(zustand, 'spenden', spenden - q.basisSpenden);
  q.basisSegen = segen;
  q.basisSpenden = spenden;
}

// Anteil 0–1 für den Balken
export function questAnteil(zustand) {
  const q = zustand.lauf.quest;
  return q ? Math.min(1, q.stand / q.ziel) : 0;
}

// Quest-Truhe öffnen: nur wenn die Quest geschafft ist. Danach kommt die nächste Quest.
// Rückgabe: { karten, segen, spenden } oder null
export function questTruheOeffnen(zustand, zufall = Math.random, truhe = QUEST_TRUHE) {
  if (!questFertig(zustand)) return null;
  const karten = kartenGeben(zustand, truhenKarten(zustand, truhe.karten, truhe.selteneChance, zufall, truhe.sehrSelteneChance));
  const spanne = truhe.segenMax - truhe.segenMin + 1;
  const segen = truhe.segenMin + Math.min(spanne - 1, Math.floor(zufall() * spanne));
  zustand.dauerhaft.segen += segen;
  const spenden = ertragProSek(zustand) * truhe.spendenMinuten * 60;
  spendenGutschreiben(zustand, spenden);
  questZiehen(zustand, zufall); // Vergleichswerte erst nach der Belohnung: sie zählt nicht für die nächste Quest
  return { karten, segen, spenden };
}
