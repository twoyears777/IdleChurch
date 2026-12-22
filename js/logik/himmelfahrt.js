// LOGIK: Minispiel „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026). Werte: js/inhalte/himmelfahrt.js.
// Ein Lauf ist ein einfaches Objekt (nicht gespeichert); dauerhaft bleibt nur dauerhaft.himmelfahrt = { best, laeufe, offen? }
// (offen = Höhe, die der Server noch nicht bestätigt hat).
// Kein HTML, keine Texte, keine Farben. Zufall kommt aus der Saat des Laufs (gleiche Saat = gleicher Lauf, testbar).
import { HIMMELFAHRT } from '../inhalte/himmelfahrt.js';
import { schalterAn } from './schalter.js';

const H = HIMMELFAHRT;

export const himmelfahrtAn = () => schalterAn('himmelfahrt');

// ab 1.16.0: Segen-Preise der Rangliste, solange sie laufen (danach null). Ausgezahlt wird auf dem Server.
export function belohnungStand(jetzt, h = H) {
  const b = h.belohnung, bis = b ? Date.parse(b.bis) : NaN;
  return b && Number.isFinite(bis) && jetzt < bis ? { bis, plaetze: b.plaetze } : null;
}

// Alte Spielstände: noch kein Bestwert
export function himmelfahrtErgaenzen(dauerhaft) {
  const h = dauerhaft.himmelfahrt && typeof dauerhaft.himmelfahrt === 'object' ? dauerhaft.himmelfahrt : {};
  const ganz = (w) => (Number.isFinite(Number(w)) && Number(w) > 0 ? Math.floor(Number(w)) : 0);
  dauerhaft.himmelfahrt = { best: ganz(h.best), laeufe: ganz(h.laeufe), ...(ganz(h.offen) ? { offen: ganz(h.offen) } : {}) };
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
    bonus: 0,          // Bonus-Meter aus eingesammelten Feuerzungen
    hindernisse: [],   // { nr, spur, y, art, halb (halbe Länge, 0 = normal), gut (true = einsammeln) }
    naechsteNr: 1,
    vorbei: false,
  };
}

export const punkte = (lauf) => Math.floor(lauf.hoehe + lauf.bonus);

// richtung −1 = links, +1 = rechts; am Rand passiert nichts
export function spurWechseln(lauf, richtung) {
  if (lauf.vorbei) return false;
  const neu = Math.max(0, Math.min(H.spuren - 1, lauf.spur + Math.sign(richtung)));
  if (neu === lauf.spur) return false;
  lauf.spur = neu;
  return true;
}

const inBereich = (a, hoehe) => hoehe >= a.ab && (a.bis === undefined || hoehe < a.bis);

// Neue Welle: eine oder zwei belegte Spuren – eine Spur bleibt immer frei. Manchmal liegt in einer freien Spur
// etwas zum Einsammeln. Manchmal kommt statt der Welle die Himmelsleiter (allein, lang).
// → zusätzlicher Abstand bis zur nächsten Welle (Länge der Leiter, sonst 0)
function welle(lauf) {
  const frei = Array.from({ length: H.spuren }, (_, i) => i);
  const neu = (spur, art, mehr = {}) => lauf.hindernisse.push({ nr: lauf.naechsteNr++, spur, y: H.startY, art, halb: 0, gut: false, ...mehr });
  const ziehen = () => frei.splice(Math.floor(zufall(lauf) * frei.length), 1)[0];
  if (inBereich(H.leiter, lauf.hoehe) && zufall(lauf) < H.leiter.anteil) {
    neu(ziehen(), H.leiter.id, { halb: H.leiter.halb, y: H.startY - H.leiter.halb });
    return 2 * H.leiter.halb;
  }
  const anzahl = zufall(lauf) < doppelAnteil(lauf.hoehe) ? Math.min(2, H.spuren - 1) : 1;
  const arten = H.arten.filter((a) => inBereich(a, lauf.hoehe));
  for (let i = 0; i < anzahl; i++) neu(ziehen(), arten[Math.floor(zufall(lauf) * arten.length)].id);
  const S = H.sammeln;
  if (lauf.hoehe >= S.ab && zufall(lauf) < S.anteil) {
    // Taube nur, wenn ein Treffer fehlt – sonst Feuerzunge
    const taube = lauf.leben < H.leben && zufall(lauf) < 0.5;
    neu(ziehen(), taube ? S.taube.id : S.feuer.id, { gut: true });
  }
  return 0;
}

const beiFigur = (h, spur) => h.spur === spur && Math.abs(h.y - H.figurY) <= H.trefferHalb + h.halb;

function teilSchritt(lauf, dt, ereignis) {
  const tempo = tempoFuer(lauf.hoehe) * (lauf.schon > 0 ? H.bremsFaktor : 1);
  const weg = tempo * dt; // Feldhöhen
  lauf.hoehe += weg * H.meterProFeld;
  lauf.schon = Math.max(0, lauf.schon - dt);
  for (const h of lauf.hindernisse) h.y += weg;
  lauf.hindernisse = lauf.hindernisse.filter((h) => h.y - h.halb < H.endeY);
  lauf.bisWelle -= weg;
  if (lauf.bisWelle <= 0) lauf.bisWelle += abstandFuer(lauf.hoehe) + welle(lauf);
  // Einsammeln geht immer, auch in der Schonzeit
  for (const g of lauf.hindernisse.filter((x) => x.gut && beiFigur(x, lauf.spur))) {
    lauf.hindernisse = lauf.hindernisse.filter((x) => x !== g);
    if (g.art === H.sammeln.taube.id) lauf.leben = Math.min(H.leben, lauf.leben + H.sammeln.taube.leben);
    else lauf.bonus += H.sammeln.feuer.bonusMeter;
    ereignis.gesammelt.push(g.art);
  }
  if (lauf.schon <= 0) {
    const h = lauf.hindernisse.find((x) => !x.gut && beiFigur(x, lauf.spur));
    if (h) {
      ereignis.treffer += 1;
      // normale Hindernisse verschwinden; die Leiter bleibt stehen (die Schonzeit reicht, um auszuweichen)
      if (!h.halb) lauf.hindernisse = lauf.hindernisse.filter((x) => x !== h);
      lauf.leben -= 1;
      lauf.schon = H.schonSek;
      if (lauf.leben <= 0) lauf.vorbei = true;
    }
  }
}

// Lauf um dtSek weiterrechnen → { treffer (Anzahl in diesem Schritt), gesammelt (Arten), vorbei }
export function laufSchritt(lauf, dtSek) {
  let rest = Math.min(Math.max(0, Number(dtSek) || 0), H.pauseMaxSek);
  const ereignis = { treffer: 0, gesammelt: [] };
  while (rest > 0 && !lauf.vorbei) {
    const dt = Math.min(rest, H.schrittMaxSek);
    teilSchritt(lauf, dt, ereignis);
    rest -= dt;
  }
  return { ...ereignis, vorbei: lauf.vorbei };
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

// ---------- Höhe an die Rangliste melden ----------
// Vor dem Senden vormerken, erst nach der Antwort streichen – ohne Netz wird beim nächsten Mal nachgesendet.
export function hoeheVormerken(zustand, hoehe) {
  const stand = himmelfahrtStand(zustand);
  if (hoehe > (stand.offen || 0)) stand.offen = hoehe;
}
export const hoeheOffen = (zustand) => himmelfahrtStand(zustand).offen || 0;
// 'wert' = der Server lehnt genau diese Höhe ab → nicht noch einmal senden
export function hoeheAntwort(zustand, hoehe, antwort) {
  const stand = himmelfahrtStand(zustand);
  if ((antwort?.ok || antwort?.fehler === 'wert') && stand.offen <= hoehe) delete stand.offen;
}
