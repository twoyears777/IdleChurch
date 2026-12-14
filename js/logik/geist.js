// LOGIK: Heiliger Geist – „Pfingstfeuer“ (ab 1.0.0, Wunsch Lukas; Idee Claude G2).
// Antippen (bereit) entzündet eine Flamme auf einem zufälligen gebauten Ministry. Solange sie brennt (flammeSek), läuft dieses
// Ministry tempo-mal so schnell. Tippt man die brennende Flamme an, springt sie sofort zu einem anderen gebauten Ministry
// (Kette, höchstens spruenge Flammen); erlischt sie, ist die Kette vorbei. Die Abklingzeit beginnt beim Entzünden.
// Zustand: dauerhaft.geistZuletzt (ms, 0 = bereit). Die laufende Flamme lebt nur im Speicher (Mini-Spiel von wenigen Sekunden).
// Werte: js/inhalte/mitarbeiter/geist.js. Kein HTML, keine Texte, keine Farben.
import GEIST from '../inhalte/mitarbeiter/geist.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';
import { charakterStufen } from './formeln.js';

let feuer = null; // { id, bis, nr, max }

const geistDa = () => BESONDERE.includes(GEIST);
export function geistLevel(zustand) {
  return geistDa() ? aktivesLevel(zustand, GEIST.id) : 0;
}

// Werte für ein Level: { spruenge, abklingSek, flammeSek, tempo }
export function geistWerte(level, c = GEIST) {
  const w = c.pfingstfeuer;
  const { voll, danach } = charakterStufen(Math.max(1, level || 1));
  return {
    spruenge: Math.floor(w.spruenge + voll * w.spruengeProStufe + danach * w.spruengeProStufeAb11),
    abklingSek: Math.round(Math.max(1, w.abklingStunden - voll * w.abklingWenigerProStufe - danach * w.abklingWenigerProStufeAb11) * 3600),
    flammeSek: w.flammeSek,
    tempo: w.tempo,
  };
}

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
  feuer = { id: topf[Math.floor(zufall() * topf.length) % topf.length], bis: jetzt + w.flammeSek * 1000, nr: 1, max: w.spruenge };
  return { ...feuer };
}

// Antippen der brennenden Flamme: springt weiter (solange Sprünge übrig sind). Rückgabe: neue Flamme, 'ende' oder null
export function flammeAntippen(zustand, ministries, id, jetzt, zufall = Math.random) {
  if (!feuerAn(jetzt) || feuer.id !== id) return null;
  if (feuer.nr >= feuer.max) { feuer = null; return 'ende'; }
  const topf = ziele(zustand, ministries, id);
  if (!topf.length) { feuer = { ...feuer, bis: jetzt + geistWerte(geistLevel(zustand)).flammeSek * 1000, nr: feuer.nr + 1 }; return { ...feuer }; }
  feuer = { id: topf[Math.floor(zufall() * topf.length) % topf.length], bis: jetzt + geistWerte(geistLevel(zustand)).flammeSek * 1000, nr: feuer.nr + 1, max: feuer.max };
  return { ...feuer };
}

// Aktuelle Flamme ({ id, bis, nr, max }) oder null (erloschen → Kette vorbei)
export function flamme(jetzt) {
  if (feuer && !feuerAn(jetzt)) feuer = null;
  return feuer ? { ...feuer } : null;
}

// Tempo je Ministry für die Spielschleife: { [id]: faktor } (leer, wenn keine Flamme brennt)
export function pfingstTempo(jetzt) {
  const f = flamme(jetzt);
  return f ? { [f.id]: GEIST.pfingstfeuer.tempo } : {};
}

export function feuerZuruecksetzen() { feuer = null; } // für Tests / Prestige
