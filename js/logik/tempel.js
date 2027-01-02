// LOGIK: Minispiel „Salomos Tempel“ (ab 1.44.0, Wunsch Lukas 02.01.2027). Werte: js/inhalte/tempel.js.
// Ein Lauf ist ein einfaches Objekt (nicht gespeichert); dauerhaft bleibt nur dauerhaft.tempel = { best, laeufe, offen? }
// (offen = Punkte, die der Server noch nicht bestätigt hat). Kein HTML, keine Texte, keine Farben.
// Zufall kommt aus der Saat des Laufs (gleiche Saat = gleiche Steine, testbar).
import { TEMPEL } from '../inhalte/tempel.js';
import { schalterAn } from './schalter.js';
import { zufallAus } from './zufall.js';

const T = TEMPEL;

export const tempelAn = () => schalterAn('tempel');

// Segen-Preise der Rangliste, solange sie laufen (danach null)
export function tempelPreise(jetzt, t = T) {
  const b = t.belohnung, bis = b ? Date.parse(b.bis) : NaN;
  return b && Number.isFinite(bis) && jetzt < bis ? { bis, plaetze: b.plaetze } : null;
}

const ganz = (w) => (Number.isFinite(Number(w)) && Number(w) > 0 ? Math.floor(Number(w)) : 0);
export function tempelErgaenzen(dauerhaft) {
  const t = dauerhaft.tempel && typeof dauerhaft.tempel === 'object' ? dauerhaft.tempel : {};
  dauerhaft.tempel = { best: ganz(t.best), laeufe: ganz(t.laeufe), ...(ganz(t.offen) ? { offen: ganz(t.offen) } : {}) };
}
export function tempelStand(zustand) {
  if (!zustand.dauerhaft.tempel) tempelErgaenzen(zustand.dauerhaft);
  return zustand.dauerhaft.tempel;
}

// ---------- Formen ----------
const FORMEN = T.formen.map((f) => ({
  ...f, zellen: f.bild.flatMap((z, y) => [...z].flatMap((c, x) => (c === '#' ? [[x, y]] : []))),
}));
const breite = (zellen) => Math.max(...zellen.map((z) => z[0])) + 1;
const hoehe = (zellen) => Math.max(...zellen.map((z) => z[1])) + 1;
export const gedreht = (zellen) => { const h = hoehe(zellen); return zellen.map(([x, y]) => [h - 1 - y, x]); };

function ziehen(lauf) {
  const moeglich = FORMEN.filter((f) => lauf.reihen >= f.ab && f.id !== lauf.letzteForm); // nie zweimal dieselbe hintereinander
  let w = lauf.zufall() * moeglich.reduce((s, f) => s + f.gewicht, 0);
  const form = moeglich.find((f) => (w -= f.gewicht) < 0) || moeglich[moeglich.length - 1];
  lauf.letzteForm = form.id;
  return { id: form.id, art: form.art, zellen: form.zellen };
}

export const stufeFuer = (reihen) => Math.floor(reihen / T.reihenProStufe);
export const fallSek = (reihen) => Math.max(T.fallMin, T.fallStart * T.fallFaktor ** stufeFuer(reihen));
export const teileFertig = (reihen) => Math.min(T.teile.length, Math.floor(reihen / T.reihenProTeil));

export function passt(lauf, zellen, x, y) {
  return zellen.every(([zx, zy]) => {
    const a = x + zx, b = y + zy;
    return a >= 0 && a < T.spalten && b >= 0 && b < T.reihen && !lauf.feld[b][a];
  });
}

const leereReihe = () => Array(T.spalten).fill(null);

export function laufStarten(saat) {
  const lauf = {
    zufall: zufallAus((Number(saat) || 0) >>> 0),
    feld: Array.from({ length: T.reihen }, leereReihe), // null | { nr, art } (nr = welcher Stein, für die Fugen)
    stein: null,       // { nr, id, art, zellen, x, y }
    naechster: null,
    naechsteNr: 1,
    letzteForm: null,
    reihen: 0,
    punkte: 0,
    uhr: 0,            // Sekunden seit dem letzten Feld nach unten
    ablage: 0, ablageNeu: 0,
    raeumt: null,      // { reihen: [y], rest } – volle Reihen leuchten gerade
    vorbei: false,
  };
  lauf.naechster = ziehen(lauf);
  neuerStein(lauf);
  return lauf;
}

function neuerStein(lauf) {
  const s = lauf.naechster;
  lauf.stein = { nr: lauf.naechsteNr++, ...s, x: Math.floor((T.spalten - breite(s.zellen)) / 2), y: 0 };
  lauf.naechster = ziehen(lauf);
  lauf.uhr = 0; lauf.ablage = 0; lauf.ablageNeu = 0;
  if (!passt(lauf, lauf.stein.zellen, lauf.stein.x, 0)) lauf.vorbei = true;
}

const aktiv = (lauf) => !lauf.vorbei && !lauf.raeumt && !!lauf.stein;
const liegt = (lauf) => !passt(lauf, lauf.stein.zellen, lauf.stein.x, lauf.stein.y + 1);
function bewegt(lauf) {
  if (lauf.ablage > 0 && lauf.ablageNeu < T.ablageNeuMax) { lauf.ablage = 0; lauf.ablageNeu += 1; }
}

// richtung −1 = links, +1 = rechts → true, wenn er sich bewegt hat
export function schieben(lauf, richtung) {
  if (!aktiv(lauf)) return false;
  const s = lauf.stein, x = s.x + Math.sign(richtung);
  if (!passt(lauf, s.zellen, x, s.y)) return false;
  s.x = x; bewegt(lauf);
  return true;
}

// Dreht im Uhrzeigersinn um die Mitte. Ist dort kein Platz, rückt der Stein ein Stück zur Seite oder nach oben.
export function drehen(lauf) {
  if (!aktiv(lauf)) return false;
  const s = lauf.stein, neu = gedreht(s.zellen);
  const x0 = s.x + Math.round((breite(s.zellen) - breite(neu)) / 2);
  const y0 = Math.max(0, s.y + Math.floor((hoehe(s.zellen) - hoehe(neu)) / 2));
  for (const dy of [0, -1, -2]) {
    for (const dx of [0, -1, 1, -2, 2]) {
      if (!passt(lauf, neu, x0 + dx, y0 + dy)) continue;
      s.zellen = neu; s.x = x0 + dx; s.y = y0 + dy; bewegt(lauf);
      return true;
    }
  }
  return false;
}

// Zeile, in der der Stein landen würde (Vorschau und Absetzen)
export function landeZeile(lauf) {
  const s = lauf.stein;
  let y = s.y;
  while (passt(lauf, s.zellen, s.x, y + 1)) y += 1;
  return y;
}

// Sofort absetzen → Ereignis wie laufSchritt (null, wenn gerade nichts zum Absetzen da ist)
export function absetzen(lauf) {
  if (!aktiv(lauf)) return null;
  lauf.stein.y = landeZeile(lauf);
  const ereignis = leeresEreignis();
  ablegen(lauf, ereignis);
  return { ...ereignis, vorbei: lauf.vorbei };
}

// gelegt = Steine abgelegt, reihen = gerade voll gewordene Reihen, teil = neu gebauter Tempelteil, fertig = Tempel fertig
const leeresEreignis = () => ({ gelegt: 0, reihen: 0, teil: null, fertig: false });

function ablegen(lauf, ereignis) {
  const s = lauf.stein;
  for (const [zx, zy] of s.zellen) lauf.feld[s.y + zy][s.x + zx] = { nr: s.nr, art: s.art };
  lauf.punkte += s.zellen.length * T.punkteStein;
  ereignis.gelegt += 1;
  lauf.stein = null;
  const voll = lauf.feld.flatMap((r, y) => (r.every(Boolean) ? [y] : []));
  if (!voll.length) { neuerStein(lauf); return; }
  const vorher = teileFertig(lauf.reihen);
  lauf.reihen += voll.length;
  lauf.punkte += T.punkteReihe[Math.min(voll.length, T.punkteReihe.length - 1)];
  ereignis.reihen += voll.length;
  const nachher = teileFertig(lauf.reihen);
  if (nachher > vorher) {
    ereignis.teil = T.teile[nachher - 1];
    if (nachher === T.teile.length) { ereignis.fertig = true; lauf.punkte += T.punkteTempel; }
  }
  lauf.raeumt = { reihen: voll, rest: T.raeumSek };
}

function teilSchritt(lauf, dt, ereignis) {
  if (lauf.raeumt) {
    lauf.raeumt.rest -= dt;
    if (lauf.raeumt.rest > 0) return;
    const weg = new Set(lauf.raeumt.reihen);
    const bleibt = lauf.feld.filter((_, y) => !weg.has(y));
    lauf.feld = [...Array.from({ length: weg.size }, leereReihe), ...bleibt];
    lauf.raeumt = null;
    neuerStein(lauf);
    return;
  }
  if (liegt(lauf)) {
    lauf.uhr = 0;
    lauf.ablage += dt;
    if (lauf.ablage >= T.ablageSek) ablegen(lauf, ereignis);
    return;
  }
  lauf.uhr += dt;
  if (lauf.uhr >= fallSek(lauf.reihen)) { lauf.uhr = 0; lauf.stein.y += 1; lauf.ablage = 0; }
}

// Lauf um dtSek weiterrechnen → { gelegt, reihen, teil, fertig, vorbei }
export function laufSchritt(lauf, dtSek) {
  let rest = Math.min(Math.max(0, Number(dtSek) || 0), 0.25); // nach Hängern/Hintergrund kein Sprung
  const ereignis = leeresEreignis();
  while (rest > 1e-9 && !lauf.vorbei) {
    const dt = Math.min(rest, T.schrittMaxSek);
    teilSchritt(lauf, dt, ereignis);
    rest -= dt;
  }
  return { ...ereignis, vorbei: lauf.vorbei };
}

// Lauf zu Ende: Bestwert merken → { punkte, reihen, teile, best, neuerBest }
export function laufAbschliessen(zustand, lauf) {
  const stand = tempelStand(zustand);
  const punkte = Math.min(T.punkteMax, lauf.punkte);
  const neuerBest = punkte > stand.best;
  if (neuerBest) stand.best = punkte;
  stand.laeufe += 1;
  return { punkte, reihen: lauf.reihen, teile: teileFertig(lauf.reihen), best: stand.best, neuerBest };
}

// ---------- Punkte an die Rangliste melden (wie bei Himmelfahrt) ----------
// Vor dem Senden vormerken, erst nach der Antwort streichen – ohne Netz wird beim nächsten Mal nachgesendet.
export function punkteVormerken(zustand, punkte) {
  const stand = tempelStand(zustand);
  if (punkte > (stand.offen || 0)) stand.offen = punkte;
}
export const punkteOffen = (zustand) => tempelStand(zustand).offen || 0;
// 'wert' = der Server lehnt genau diese Punkte ab → nicht noch einmal senden
export function punkteAntwort(zustand, punkte, antwort) {
  const stand = tempelStand(zustand);
  if ((antwort?.ok || antwort?.fehler === 'wert') && stand.offen <= punkte) delete stand.offen;
}
