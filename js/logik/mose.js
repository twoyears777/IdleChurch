// LOGIK: Mose – „Versorgung in der Wüste“ (ab 0.32.0, Wunsch Lukas).
// Jeden Kalendertag (Gerätezeit, wie der Karten-Shop) liegt zwischen manna.abStunde (4 Uhr) und manna.bisStunde (12 Uhr)
// Manna bei Mose, solange man Mose besitzt. Einmal einsammeln pro Tag (dauerhaft.mannaTag = zuletzt eingesammelter Tag).
// Der Inhalt wird beim Einsammeln gezogen: Pakete aus Segen, Spenden (Minuten Einkommen) und/oder Karten.
// Wer die Uhr zurückstellt, bekommt kein zweites Manna (nur ein späterer Tag zählt).
// Werte in js/inhalte/mitarbeiter/mose.js. Kein HTML, keine Texte, keine Farben.
import { charakterStufen } from './formeln.js'; // ab 0.86.0
import { aktivesLevel } from './charakterauswahl.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { truhenKarten, kartenGeben } from './karten.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js'; // spendenGutschreiben ab 0.36.0 (B10)
import { aktiveMinistries } from './plaetze.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung
import { familienFaktor } from './familie.js'; // ab 0.62.0: Geschwister-Bonus

// Der Charakter mit dem Manna (Mose)
export const MOSE = BESONDERE.find((c) => c.manna) || null;

const zwei = (n) => String(n).padStart(2, '0');

// Kalendertag (Gerätezeit) als JJJJ-MM-TT
export function mannaTagVon(jetzt) {
  const d = new Date(jetzt);
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}

// Level von Mose im Spielstand (0 = nicht freigeschaltet)
function moseLevel(zustand) {
  return MOSE ? aktivesLevel(zustand, MOSE.id) : 0; // ab 0.38.0: nur, wenn im Durchlauf gewählt
}

// Mengen je Paket für ein Level: { segen: [min, max], spendenMinuten: [min, max], karten: [min, max] }
// „Einfach ein bisschen mehr Manna“ (Wunsch Lukas): je Level +steigerungProLevel auf alle Mengen, gerundet.
// ab 0.62.0: familie = Familien-Bonus (Mose, Aaron, Mirjam auf dem Feld → alle Mengen × faktor)
export function mannaWerte(level, c = MOSE, familie = 1) {
  const m = c?.manna;
  if (!m) return null;
  const f = (1 + charakterStufen(level).wert * m.steigerungProLevel) * familie; // ab 0.86.0 Lv. 11–30 halbe Steigerung
  const spanne = ([a, b]) => [Math.round(a * f), Math.round(b * f)];
  return { segen: spanne(m.segen), spendenMinuten: spanne(m.spendenMinuten), karten: spanne(m.karten) };
}

// Zustand: { phase, ab, bis } – phase 'fehlt' (kein Mose) | 'frueh' (vor 4 Uhr) | 'bereit' | 'abgeholt' (heute schon) | 'vorbei' (ab 12 Uhr).
// ab/bis = Zeitpunkte (ms) des heutigen Fensters.
export function mannaStatus(zustand, jetzt) {
  const m = MOSE?.manna;
  if (!m || !moseLevel(zustand)) return { phase: 'fehlt', ab: 0, bis: 0 };
  const ab = new Date(jetzt); ab.setHours(m.abStunde, 0, 0, 0);
  const bis = new Date(jetzt); bis.setHours(m.bisStunde, 0, 0, 0);
  const tag = mannaTagVon(jetzt);
  const zuletzt = zustand.dauerhaft.mannaTag || '';
  let phase;
  if (zuletzt >= tag) phase = 'abgeholt';
  else if (jetzt < ab.getTime()) phase = 'frueh';
  else if (jetzt >= bis.getTime()) phase = 'vorbei';
  else phase = 'bereit';
  return { phase, ab: ab.getTime(), bis: bis.getTime() };
}

export function mannaBereit(zustand, jetzt) {
  return mannaStatus(zustand, jetzt).phase === 'bereit';
}

function zwischen([a, b], zufall) {
  return a + Math.min(b - a, Math.floor(zufall() * (b - a + 1)));
}

// Welche Pakete heute drin sind: 1 Paket nach gewichte, mit kombiChance ein zweites, anderes dazu.
export function mannaPakete(zufall = Math.random, c = MOSE) {
  const m = c.manna;
  const arten = Object.entries(m.gewichte).filter(([, g]) => g > 0);
  const waehle = (liste) => {
    const summe = liste.reduce((s, [, g]) => s + g, 0);
    let w = zufall() * summe;
    return (liste.find(([, g]) => (w -= g) < 0) || liste[liste.length - 1])[0];
  };
  const erstes = waehle(arten);
  const pakete = [erstes];
  const rest = arten.filter(([a]) => a !== erstes);
  if (rest.length && zufall() < m.kombiChance) pakete.push(waehle(rest));
  return pakete;
}

// Einsammeln. Rückgabe: { segen, spenden, karten: [{ art, id, anzahl, neu }], pakete } oder null (nicht bereit).
export function mannaEinsammeln(zustand, jetzt, zufall = Math.random) {
  if (!mannaBereit(zustand, jetzt)) return null;
  zustand.dauerhaft.mannaTag = mannaTagVon(jetzt);
  const werte = mannaWerte(moseLevel(zustand), MOSE, familienFaktor(zustand, MOSE.id));
  const pakete = mannaPakete(zufall);
  const r = { segen: 0, spenden: 0, karten: [], pakete };
  for (const p of pakete) {
    if (p === 'segen') {
      r.segen = zwischen(werte.segen, zufall);
      r.segen = segenGutschreiben(zustand, r.segen);
    } else if (p === 'spenden') {
      r.spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * zwischen(werte.spendenMinuten, zufall) * 60;
      r.spenden = spendenGutschreiben(zustand, r.spenden);
    } else if (p === 'karten') {
      r.karten = kartenGeben(zustand, truhenKarten(zustand, zwischen(werte.karten, zufall), MOSE.manna.selteneChance || 0, zufall));
    }
  }
  return r;
}
