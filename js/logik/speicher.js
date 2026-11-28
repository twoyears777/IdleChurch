// LOGIK: Spielstand auf dem Gerät (localStorage), in zwei Teilen:
//  1. "lauf":      der aktuelle Durchlauf (Spenden, Stufen). Wird bei einem Prestige zurückgesetzt.
//  2. "dauerhaft": Segen, Ministry-Karten und Mitarbeiter. Bleibt bei einem Prestige.

import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer } from '../inhalte/mitarbeiter/index.js';

const SCHLUESSEL = {
  lauf: 'idlechurch_lauf',
  dauerhaft: 'idlechurch_dauerhaft',
  zuletzt: 'idlechurch_zuletzt',
  meldung: 'idlechurch_meldung', // nur kurz, übers Neuladen bei einem Update
};

export const VERSION = 3;

export function neuerLauf(ministries) {
  const lauf = { version: VERSION, spenden: 0, ministries: {} };
  for (const m of ministries) {
    lauf.ministries[m.id] = { stufe: m.freischaltKosten === 0 ? 1 : 0, fortschritt: 0, automatisch: false };
  }
  return lauf;
}

export function neuDauerhaft(ministries) {
  const d = { version: VERSION, segen: 0, karten: {}, mitarbeiter: {} };
  for (const m of ministries) d.karten[m.id] = { level: 1, frei: false };
  return d;
}

function zahl(wert) {
  return typeof wert === 'number' && Number.isFinite(wert) && wert >= 0 ? wert : 0;
}

// Ergänzt fehlende Ministries (z. B. neue Dateien) und repariert kaputte Werte.
export function ergaenzen(lauf, dauerhaft, ministries) {
  const leerLauf = neuerLauf(ministries);
  const leerDauer = neuDauerhaft(ministries);
  lauf.spenden = zahl(lauf.spenden);
  dauerhaft.segen = zahl(dauerhaft.segen);
  lauf.ministries = lauf.ministries || {};
  dauerhaft.karten = dauerhaft.karten || {};
  dauerhaft.mitarbeiter = dauerhaft.mitarbeiter || {};
  for (const m of ministries) {
    const l = lauf.ministries[m.id] || leerLauf.ministries[m.id];
    lauf.ministries[m.id] = { stufe: zahl(l.stufe), fortschritt: zahl(l.fortschritt), automatisch: l.automatisch === true };
    const k = dauerhaft.karten[m.id] || leerDauer.karten[m.id];
    // altes Format (ausstattung/tempo) wird in ein Level umgerechnet
    const level = k.level !== undefined ? zahl(k.level) : 1 + zahl(k.ausstattung) + zahl(k.tempo);
    dauerhaft.karten[m.id] = {
      level: Math.min(Math.max(level, 1), m.karte.level.length + 1),
      frei: k.frei === true || lauf.ministries[m.id].stufe > 0, // Ministry-Karte freigeschaltet (bleibt bei Prestige)
    };
    // Mitarbeiter kommt mit dem Bauen: gebaute Ministries haben ihn immer
    const ma = mitarbeiterFuer(m.id);
    if (ma && lauf.ministries[m.id].stufe > 0 && !dauerhaft.mitarbeiter[ma.id]) {
      dauerhaft.mitarbeiter[ma.id] = { level: REGELN.mitarbeiterStartLevel };
    }
  }
  for (const id of Object.keys(dauerhaft.mitarbeiter)) {
    const level = zahl(dauerhaft.mitarbeiter[id] && dauerhaft.mitarbeiter[id].level);
    dauerhaft.mitarbeiter[id] = { level: Math.min(Math.max(level, 1), REGELN.mitarbeiterMaxLevel) };
  }
  lauf.version = VERSION;
  dauerhaft.version = VERSION;
}

function lesen(speicher, schluessel) {
  try {
    const roh = speicher.getItem(schluessel);
    return roh ? JSON.parse(roh) : null;
  } catch {
    return null;
  }
}

function schreiben(speicher, schluessel, wert) {
  try {
    speicher.setItem(schluessel, JSON.stringify(wert));
  } catch {
    // Speicher voll oder gesperrt: Spiel läuft trotzdem weiter
  }
}

export function laden(ministries, speicher = globalThis.localStorage) {
  const lauf = lesen(speicher, SCHLUESSEL.lauf) || neuerLauf(ministries);
  const dauerhaft = lesen(speicher, SCHLUESSEL.dauerhaft) || neuDauerhaft(ministries);
  ergaenzen(lauf, dauerhaft, ministries);
  const zuletzt = Number(lesen(speicher, SCHLUESSEL.zuletzt)) || null;
  return { lauf, dauerhaft, zuletzt };
}

export function speichern(zustand, jetzt, speicher = globalThis.localStorage) {
  schreiben(speicher, SCHLUESSEL.lauf, zustand.lauf);
  schreiben(speicher, SCHLUESSEL.dauerhaft, zustand.dauerhaft);
  schreiben(speicher, SCHLUESSEL.zuletzt, jetzt);
  zustand.zuletzt = jetzt;
}

// Meldung "Willkommen zurück" übers Neuladen bei einem Update retten.
// sessionStorage: gilt nur für diese Sitzung der App, nicht dauerhaft.
export function meldungMerken(meldung, speicher = globalThis.sessionStorage) {
  if (!speicher || !meldung || !(meldung.verdient > 0)) return;
  schreiben(speicher, SCHLUESSEL.meldung, { verdient: meldung.verdient, sek: zahl(meldung.sek) });
}

export function meldungHolen(speicher = globalThis.sessionStorage) {
  if (!speicher) return null;
  const m = lesen(speicher, SCHLUESSEL.meldung);
  try { speicher.removeItem(SCHLUESSEL.meldung); } catch { /* egal */ }
  if (!m || !(zahl(m.verdient) > 0)) return null;
  return { verdient: m.verdient, sek: zahl(m.sek) };
}
