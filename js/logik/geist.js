// LOGIK: Heiliger Geist – „Pfingstfeuer“ (ab 1.0.0, Wunsch Lukas; Idee Claude G2).
// Ab 1.23.0 (Idee Feedback #27, Go Lukas): Antippen (bereit) entzündet eine Flamme auf einem zufälligen gebauten Ministry.
// Tippt man sie an, solange sie brennt, ist das ein Treffer: sofort ertragSek Sekunden Ertrag aller gebauten Ministries (auch
// nicht automatisierte), und die Flamme springt weiter. Jede Flamme brennt kürzer als die davor; erlischt sie oder ist die
// höchste Trefferzahl erreicht, ist die Kette vorbei. Die Abklingzeit beginnt beim Entzünden.
// Zustand: dauerhaft.geistZuletzt (ms, 0 = bereit). Die laufende Flamme lebt nur im Speicher (Mini-Spiel von wenigen Sekunden).
// Werte: js/inhalte/mitarbeiter/geist.js. Kein HTML, keine Texte, keine Farben.
import GEIST from '../inhalte/mitarbeiter/geist.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';
import { charakterStufen } from './formeln.js';
import { dauer, ertrag, spendenGutschreiben } from './spiel.js';

let feuer = null; // { id, bis, nr, max }

const geistDa = () => BESONDERE.includes(GEIST);
function geistLevel(zustand) {
  return geistDa() ? aktivesLevel(zustand, GEIST.id) : 0;
}

// Stützwerte [Lv. 1, Lv. 10, Lv. 30] gleichmäßig auf ein Level umrechnen
function zwischen([a, b, c], level) {
  const lv = Math.min(30, Math.max(1, level || 1));
  return lv <= 10 ? a + ((b - a) * (lv - 1)) / 9 : b + ((c - b) * (lv - 10)) / 20;
}

// Werte für ein Level: { treffer, abklingSek, flammeSek, kuerzer, ertragSek }
export function geistWerte(level, c = GEIST) {
  const w = c.pfingstfeuer;
  const lv = Math.max(1, level || 1);
  const { voll, danach } = charakterStufen(lv);
  return {
    treffer: Math.round(zwischen(w.treffer, lv)),
    abklingSek: Math.round(Math.max(1, w.abklingStunden - voll * w.abklingWenigerProStufe - danach * w.abklingWenigerProStufeAb11) * 3600),
    flammeSek: w.flammeSek,
    kuerzer: zwischen(w.kuerzer, lv),
    ertragSek: w.ertragSek + (lv - 1) * w.ertragSekProStufe,
  };
}

// So lange (ms) brennt die nr-te Flamme einer Kette
export const flammeMs = (w, nr) => w.flammeSek * 1000 * Math.pow(1 - w.kuerzer, nr - 1);

// 'fehlt' | 'brennt' | 'bereit' | 'abklingen' mit Restsekunden (Abklingzeit) und Anteil 0–1
export function geistStatus(zustand, jetzt) {
  const level = geistLevel(zustand);
  if (!level) return { phase: 'fehlt', rest: 0, anteil: 0 };
  if (feuerAn(jetzt)) return { phase: 'brennt', rest: 0, anteil: 0, feuer: { ...feuer } };
  const zuletzt = zustand.dauerhaft.geistZuletzt || 0;
  if (!zuletzt) return { phase: 'bereit', rest: 0, anteil: 1 };
  const { abklingSek } = geistWerte(level);
  const vergangen = (jetzt - zuletzt) / 1000;
  if (vergangen < 0) { zustand.dauerhaft.geistZuletzt = jetzt; return { phase: 'abklingen', rest: abklingSek, anteil: 0 }; } // Uhr zurückgestellt
  if (vergangen >= abklingSek) return { phase: 'bereit', rest: 0, anteil: 1 };
  return { phase: 'abklingen', rest: Math.ceil(abklingSek - vergangen), anteil: vergangen / abklingSek };
}

const feuerAn = (jetzt) => !!feuer && jetzt < feuer.bis;

// Gebaute Ministries (Stufe > 0) außer ohne
function ziele(zustand, ministries, ohne) {
  return ministries.filter((m) => (zustand.lauf.ministries[m.id]?.stufe || 0) > 0 && m.id !== ohne).map((m) => m.id);
}

// Antippen des Heiligen Geistes: entzündet die erste Flamme. Rückgabe: { id, nr, max } oder null
export function pfingstfeuerStarten(zustand, ministries, jetzt, zufall = Math.random) {
  if (geistStatus(zustand, jetzt).phase !== 'bereit') return null;
  const topf = ziele(zustand, ministries, null);
  if (!topf.length) return null;
  const w = geistWerte(geistLevel(zustand));
  zustand.dauerhaft.geistZuletzt = jetzt;
  feuer = { id: topf[Math.floor(zufall() * topf.length) % topf.length], bis: jetzt + flammeMs(w, 1), nr: 1, max: w.treffer };
  return { ...feuer };
}

// Ein Treffer: sek Sekunden Ertrag aller gebauten Ministries gutschreiben (Fortschritt der Ministries bleibt unberührt)
export function trefferErtrag(zustand, ministries, sek) {
  let summe = 0;
  for (const m of ministries) {
    if (!((zustand.lauf.ministries[m.id]?.stufe || 0) > 0)) continue;
    const d = dauer(zustand, m);
    if (d > 0) summe += (ertrag(zustand, m) / d) * sek;
  }
  return summe > 0 ? spendenGutschreiben(zustand, summe) : 0;
}

// Antippen der brennenden Flamme = Treffer. Rückgabe: { betrag, flamme } (flamme = nächste oder null, wenn die Kette voll ist)
// oder null (falsche oder erloschene Flamme)
export function flammeAntippen(zustand, ministries, id, jetzt, zufall = Math.random) {
  if (!feuerAn(jetzt) || feuer.id !== id) return null;
  const w = geistWerte(geistLevel(zustand));
  const betrag = trefferErtrag(zustand, ministries, w.ertragSek);
  if (feuer.nr >= feuer.max) { feuer = null; return { betrag, flamme: null }; }
  const topf = ziele(zustand, ministries, id);
  const nr = feuer.nr + 1;
  // nur ein Ministry gebaut: Flamme bleibt dort
  feuer = { id: topf.length ? topf[Math.floor(zufall() * topf.length) % topf.length] : id, bis: jetzt + flammeMs(w, nr), nr, max: feuer.max };
  return { betrag, flamme: { ...feuer } };
}

// Aktuelle Flamme ({ id, bis, nr, max }) oder null (erloschen → Kette vorbei)
export function flamme(jetzt) {
  if (feuer && !feuerAn(jetzt)) feuer = null;
  return feuer ? { ...feuer } : null;
}

export function feuerZuruecksetzen() { feuer = null; } // für Tests / Prestige
