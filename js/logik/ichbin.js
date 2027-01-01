// LOGIK: Rainbow-Karte „ICH BIN“ (ab 1.41.0, Wunsch Lukas). Werte und Ablauf: js/inhalte/ichbin.js. Kein HTML, keine Texte.
// dauerhaft.ichbin = { prestiges, wunder, flammen, siege, dritt, da } (da = Zeitpunkt ms, seit dem man die Karte hat, 0 = noch nicht)
// lauf.ichbinStart = Zeitpunkt, zu dem „Drei in eins“ in diesem Durchlauf ausgelöst wurde (0 = noch frei)
import { ICHBIN } from '../inhalte/ichbin.js';
import { nichtNegativ } from './werte.js';
import { schalterAn } from './schalter.js';
import { alleDreiDa } from './dreieinigkeit.js';

const ganz = (v) => Math.floor(nichtNegativ(v));
export const ichbinAn = () => schalterAn(ICHBIN.schalter) && schalterAn('dreieinigkeit');

// Stand aus dem Speicher lesbar machen (speicher.js → ergaenzen). Nie begonnen = null, damit alte Spielstände gleich bleiben
export function ichbinPruefen(roh) {
  if (!roh || typeof roh !== 'object' || Array.isArray(roh)) return null;
  const s = { siege: Math.min(ICHBIN.finale.siege, ganz(roh.siege)), dritt: roh.dritt === true, da: ganz(roh.da) };
  for (const l of ICHBIN.lichter) s[l.feld] = Math.min(l.ziel, ganz(roh[l.feld]));
  return s;
}

export const ichbinDa = (zustand) => ichbinAn() && (zustand?.dauerhaft?.ichbin?.da || 0) > 0;

// 'aus' (Schalter) | 'verborgen' (nicht alle drei) | 'lichter' | 'finale' | 'bereit' (Lichtsäule antippen) | 'da'
export function ichbinPhase(zustand) {
  if (!ichbinAn()) return 'aus';
  if (ichbinDa(zustand)) return 'da';
  if (!alleDreiDa(zustand)) return 'verborgen';
  const s = zustand.dauerhaft.ichbin;
  if (!ICHBIN.lichter.every((l) => (s?.[l.feld] || 0) >= l.ziel)) return 'lichter';
  return s.dritt || s.siege >= ICHBIN.finale.siege ? 'bereit' : 'finale';
}

// Die drei Lichter mit Fortschritt: [{ id, feld, wert, ziel, brennt }]
export function ichbinLichter(zustand) {
  const s = zustand?.dauerhaft?.ichbin;
  return ICHBIN.lichter.map((l) => {
    const wert = Math.min(l.ziel, s?.[l.feld] || 0);
    return { ...l, wert, brennt: wert >= l.ziel };
  });
}

// Zählen (nur, solange die Lichter offen sind). Rückgabe: id des Lichts, das gerade angegangen ist, sonst null
export function ichbinZaehlen(zustand, feld) {
  if (ichbinPhase(zustand) !== 'lichter') return null;
  const l = ICHBIN.lichter.find((x) => x.feld === feld);
  if (!l) return null;
  const s = zustand.dauerhaft.ichbin = ichbinPruefen(zustand.dauerhaft.ichbin || {});
  if (s[feld] >= l.ziel) return null;
  s[feld] += 1;
  return s[feld] >= l.ziel ? l.id : null;
}

// Runden aus DESERT anrechnen (post = { siege, dritt } aus finalepost.js). Zählt nur im Finale. Rückgabe: true = geändert
export function ichbinFinaleZaehlen(zustand, post) {
  if (!post || ichbinPhase(zustand) !== 'finale') return false;
  const s = zustand.dauerhaft.ichbin;
  const siege = Math.min(ICHBIN.finale.siege, s.siege + ganz(post.siege));
  if (siege === s.siege && !post.dritt) return false;
  s.siege = siege;
  s.dritt = s.dritt || !!post.dritt;
  return true;
}

// Lichtsäule antippen: aus drei wird eins. Die drei Karten bleiben
export function ichbinVereinen(zustand, jetzt) {
  if (ichbinPhase(zustand) !== 'bereit') return false;
  zustand.dauerhaft.ichbin.da = Math.max(1, Math.floor(jetzt));
  return true;
}

// ---------- „Drei in eins“ ----------
const W = ICHBIN.wirkung;
let tipps = { start: 0, anzahl: 0, zuletzt: {} }; // nur im Speicher: gehört zu einem Einsatz von 33 Sekunden

// 'fehlt' | 'bereit' | 'aktiv' (rest = Sekunden) | 'regenbogen' (bis zum Prestige)
export function ichbinWirkung(zustand, jetzt) {
  if (!ichbinDa(zustand)) return { phase: 'fehlt', rest: 0, anteil: 0 };
  const start = zustand.lauf?.ichbinStart || 0;
  if (!start) return { phase: 'bereit', rest: 0, anteil: 0 };
  const sek = (jetzt - start) / 1000;
  if (sek >= 0 && sek < W.dauerSek) return { phase: 'aktiv', rest: W.dauerSek - sek, anteil: sek / W.dauerSek };
  return { phase: 'regenbogen', rest: 0, anteil: 1 };
}

export function ichbinStarten(zustand, jetzt) {
  if (ichbinWirkung(zustand, jetzt).phase !== 'bereit') return false;
  zustand.lauf.ichbinStart = jetzt;
  return true;
}

// Zusätzliches Tempo (wird addiert, nicht mit Tempo-Knopf, Eva … multipliziert): 2 Minuten je Sekunde = 120 statt 1 → +119
export const ichbinTempoPlus = (zustand, jetzt) => (ichbinWirkung(zustand, jetzt).phase === 'aktiv' ? W.minutenProSek * 60 - 1 : 0);

// Regenbogen: Faktor auf alle Spenden, ab dem Auslösen bis zum Prestige
export const ichbinFaktor = (zustand) => (zustand?.lauf?.ichbinStart > 0 && ichbinDa(zustand) ? 1 + W.bonus : 1);

// Brennt auf diesem Ministry gerade eine Flamme zum Antippen?
export function ichbinFlammeAn(zustand, id, jetzt) {
  if (ichbinWirkung(zustand, jetzt).phase !== 'aktiv' || !(zustand.lauf.ministries[id]?.stufe > 0)) return false;
  if (tipps.start !== zustand.lauf.ichbinStart) return true;
  return tipps.anzahl < W.tippsMax && jetzt - (tipps.zuletzt[id] || 0) >= W.tippPauseMs;
}

// Tipp auf eine Flamme. Rückgabe: Sekunden Ertrag, die es dafür gibt (0 = nichts)
export function ichbinTippen(zustand, id, jetzt) {
  if (!ichbinFlammeAn(zustand, id, jetzt)) return 0;
  const start = zustand.lauf.ichbinStart;
  if (tipps.start !== start) tipps = { start, anzahl: 0, zuletzt: {} };
  tipps.anzahl++;
  tipps.zuletzt[id] = jetzt;
  return W.tippSek;
}
