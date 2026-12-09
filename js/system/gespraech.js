// SYSTEM: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026) – Speicher auf dem Gerät und Anfrage an den Server.
// localStorage idlechurch_gespraech (Paket, letzte Ereignisse, Zeiten; bleibt beim Prestige) und idlechurch_gespraech_an
// (Schalter, Standard an). Server: Edge Function „idlechurch-sprueche“ im Projekt „manna“ (werkzeuge/supabase/),
// nur mit Sitzungs-Token (eingeloggt). Grenzen (je Konto/Tag, 2 $/Tag gesamt) prüft der Server.
import { rufen, PROJEKT } from './rangliste.js';
import { gespraechErgaenzen } from '../logik/gespraech.js';
import { GESPRAECH } from '../inhalte/gespraech.js';

const SPEICHER = 'idlechurch_gespraech';
const SCHALTER = 'idlechurch_gespraech_an';
const ADRESSE = PROJEKT + '/functions/v1/idlechurch-sprueche';

export function gespraechLaden() {
  try { return gespraechErgaenzen(JSON.parse(globalThis.localStorage.getItem(SPEICHER) || 'null')); } catch { return gespraechErgaenzen(null); }
}

export function gespraechSpeichern(g) {
  try { globalThis.localStorage.setItem(SPEICHER, JSON.stringify(g)); } catch { /* voll/gesperrt: nur diese Sitzung */ }
}

export function gespraechAn() {
  try { return globalThis.localStorage.getItem(SCHALTER) !== '0'; } catch { return true; }
}

export function gespraechSchalten(an) {
  try { globalThis.localStorage.setItem(SCHALTER, an ? '1' : '0'); } catch { /* egal */ }
}

// → { sprueche } | { fehler } | null (Netzfehler)
export function spruecheHolen(token, daten) {
  return rufen('idlechurch-sprueche', { token, ...daten }, { adresse: ADRESSE, warten: daten.art === 'paket' ? GESPRAECH.paketWartenMs : GESPRAECH.wartenMs }).catch(() => null);
}
