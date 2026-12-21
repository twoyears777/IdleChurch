// LOGIK: Minispiel „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026). Werte: js/inhalte/himmelfahrt.js.
// Ein Lauf ist ein einfaches Objekt (nicht gespeichert); dauerhaft bleibt nur dauerhaft.himmelfahrt = { best, laeufe }.
// Kein HTML, keine Texte, keine Farben. Zufall kommt aus der Saat des Laufs (gleiche Saat = gleicher Lauf, testbar).
import { HIMMELFAHRT } from '../inhalte/himmelfahrt.js';
import { schalterAn } from './schalter.js';

const H = HIMMELFAHRT;

export const himmelfahrtAn = () => schalterAn('himmelfahrt');

// Alte Spielstände: noch kein Bestwert
export function himmelfahrtErgaenzen(dauerhaft) {
  const h = dauerhaft.himmelfahrt && typeof dauerhaft.himmelfahrt === 'object' ? dauerhaft.himmelfahrt : {};
  const ganz = (w) => (Number.isFinite(Number(w)) && Number(w) > 0 ? Math.floor(Number(w)) : 0);
  dauerhaft.himmelfahrt = { best: ganz(h.best), laeufe: ganz(h.laeufe) };
}

export function himmelfahrtStand(zustand) {
  if (!zustand.dauerhaft.himmelfahrt) himmelfahrtErgaenzen(zustand.dauerhaft);
  return zustand.dauerhaft.himmelfahrt;
}

// Zufallszahl 0..1 aus der Saat des Laufs (mulberry32)
function zufall(lauf) {
  lauf.saat = (lauf.saat + 0x6D2B79F5) >>> 0;
  let t = lauf.saat;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const tempoFuer = (hoehe) => Math.min(H.tempoMax, H.tempoStart + hoehe * H.tempoProMeter);
export const abstandFuer = (hoehe) => Math.max(H.abstandMin, H.abstandStart - hoehe * H.abstandProMeter);
const doppelAnteil = (hoehe) => (hoehe < H.doppelAb ? 0
  : Math.min(H.doppelAnteilMax, H.doppelAnteilStart + (hoehe - H.doppelAb) * H.doppelAnteilProMeter));
export const zoneFuer = (hoehe) => H.zonen.filter((z) => hoehe >= z.ab).pop().id;

export function laufStarten(saat) {
  return {
    saat: (Number(saat) || 0) >>> 0,
    spur: Math.floor(H.spuren / 2),
    hoehe: 0,          // Meter (mit Nachkommastellen; Punktestand = abgerundet)
    leben: H.leben,
    schon: 0,          // Sekunden Schonzeit nach einem Treffer
    bisWelle: H.abstandStart, // Feldhöhen bis zur nächsten Welle
    hindernisse: [],   // { nr, spur, y, art }
    naechsteNr: 1,
    vorbei: false,
  };
}

export const punkte = (lauf) => Math.floor(lauf.hoehe);

// richtung −1 = links, +1 = rechts; am Rand passiert nichts
export function spurWechseln(lauf, richtung) {
  if (lauf.vorbei) return false;
  const neu = Math.max(0, Math.min(H.spuren - 1, lauf.spur + Math.sign(richtung)));
  if (neu === lauf.spur) return false;
  lauf.spur = neu;
  return true;
}

// Neue Welle: eine oder zwei belegte Spuren – eine Spur bleibt immer frei.
function welle(lauf) {
  const frei = Array.from({ length: H.spuren }, (_, i) => i);
  const anzahl = zufall(lauf) < doppelAnteil(lauf.hoehe) ? Math.min(2, H.spuren - 1) : 1;
  const arten = H.arten.filter((a) => lauf.hoehe >= a.ab);
  for (let i = 0; i < anzahl; i++) {
    const spur = frei.splice(Math.floor(zufall(lauf) * frei.length), 1)[0];
    const art = arten[Math.floor(zufall(lauf) * arten.length)].id;
    lauf.hindernisse.push({ nr: lauf.naechsteNr++, spur, y: H.startY, art });
  }
}

function teilSchritt(lauf, dt) {
  const tempo = tempoFuer(lauf.hoehe) * (lauf.schon > 0 ? H.bremsFaktor : 1);
  const weg = tempo * dt; // Feldhöhen
  lauf.hoehe += weg * H.meterProFeld;
  lauf.schon = Math.max(0, lauf.schon - dt);
  for (const h of lauf.hindernisse) h.y += weg;
  lauf.hindernisse = lauf.hindernisse.filter((h) => h.y < H.endeY);
  lauf.bisWelle -= weg;
  if (lauf.bisWelle <= 0) { welle(lauf); lauf.bisWelle += abstandFuer(lauf.hoehe); }
  let treffer = false;
  if (lauf.schon <= 0) {
    const h = lauf.hindernisse.find((x) => x.spur === lauf.spur && Math.abs(x.y - H.figurY) <= H.trefferHalb);
    if (h) {
      treffer = true;
      lauf.hindernisse = lauf.hindernisse.filter((x) => x !== h);
      lauf.leben -= 1;
      lauf.schon = H.schonSek;
      if (lauf.leben <= 0) lauf.vorbei = true;
    }
  }
  return treffer;
}

// Lauf um dtSek weiterrechnen → { treffer (Anzahl in diesem Schritt), vorbei }
export function laufSchritt(lauf, dtSek) {
  let rest = Math.min(Math.max(0, Number(dtSek) || 0), H.pauseMaxSek);
  let treffer = 0;
  while (rest > 0 && !lauf.vorbei) {
    const dt = Math.min(rest, H.schrittMaxSek);
    if (teilSchritt(lauf, dt)) treffer += 1;
    rest -= dt;
  }
  return { treffer, vorbei: lauf.vorbei };
}

// Lauf zu Ende: Bestwert merken → { hoehe, best, neuerBest }
export function laufAbschliessen(zustand, lauf) {
  const stand = himmelfahrtStand(zustand);
  const hoehe = punkte(lauf);
  const neuerBest = hoehe > stand.best;
  if (neuerBest) stand.best = hoehe;
  stand.laeufe += 1;
  return { hoehe, best: stand.best, neuerBest };
}
