// LOGIK: Profil für die Rangliste (ab 0.12.0, Wunsch Lukas): Spitzname plus anonyme Kennung, kein Login.
// Wird auf dem Gerät gemerkt, getrennt vom Spielstand (bleibt bei einem Prestige; Handywechsel = Name weg).
// Kennung = öffentliche Nummer, Geheimnis = nur dieses Gerät darf seinen Eintrag ändern.
// Kein HTML, keine Texte, keine Farben.

import { REGELN } from '../inhalte/regeln.js';
import { lokal } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)

const SCHLUESSEL = 'idlechurch_profil';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function zufallsHex(bytes) {
  const z = new Uint8Array(bytes);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(z);
  else for (let i = 0; i < bytes; i++) z[i] = Math.floor(Math.random() * 256);
  return [...z].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function neueKennung() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const h = zufallsHex(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export function neuesProfil() {
  return { kennung: neueKennung(), geheim: zufallsHex(24), spitzname: '', gemeldet: -1 };
}

// Ungültiges oder Fehlendes wird ersetzt. gemeldet = zuletzt an die Rangliste geschickter Prestige-Wert.
export function profilPruefen(roh) {
  if (!roh || typeof roh !== 'object' || !UUID.test(roh.kennung) || typeof roh.geheim !== 'string' || roh.geheim.length < 20) {
    return neuesProfil();
  }
  const name = spitznamePruefen(roh.spitzname);
  return {
    kennung: roh.kennung,
    geheim: roh.geheim,
    spitzname: name.ok ? name.name : '',
    gemeldet: Number.isInteger(roh.gemeldet) ? roh.gemeldet : -1,
  };
}

export function profilLaden(speicher = lokal()) {
  try {
    const p = profilPruefen(JSON.parse(speicher?.getItem(SCHLUESSEL) || 'null'));
    profilSpeichern(p, speicher);
    return p;
  } catch {
    return neuesProfil();
  }
}

export function profilSpeichern(profil, speicher = lokal()) {
  try { speicher?.setItem(SCHLUESSEL, JSON.stringify(profil)); } catch { /* voll oder gesperrt: egal */ }
}

// Leerzeichen zusammenfassen, Steuerzeichen raus. Ergebnis: { ok, name, fehler: 'kurz' | 'lang' | null }
export function spitznamePruefen(text) {
  // eslint-disable-next-line no-control-regex -- Steuerzeichen sollen raus
  const name = String(text ?? '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  const laenge = [...name].length;
  if (laenge < REGELN.spitznameMin) return { ok: false, name, fehler: 'kurz' };
  if (laenge > REGELN.spitznameMax) return { ok: false, name, fehler: 'lang' };
  return { ok: true, name, fehler: null };
}

// Muss der aktuelle Stand an die Rangliste? Nur mit Spitznamen und wenn sich Prestige geändert hat.
export function meldenNoetig(profil, prestige) {
  return !!profil.spitzname && profil.gemeldet !== prestige;
}
