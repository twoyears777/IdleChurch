// LOGIK: Bilanz des Match-Spiels auf diesem Gerät (ab 1.26.0): Runden, Siege, zuletzt gewählte Figur und das Können der Bots.
// Eigener Schlüssel, der Spielstand der Kirche bleibt unberührt (kein Einfluss auf Spenden, Karten oder Prestige).
import { MATCH } from '../inhalte/match.js';
import { botKoennenNach } from './match.js';
import { merken, gemerkt } from './ablage.js';
import { MATCH_NETZ } from '../inhalte/matchnetz.js';

export const MATCH_SCHLUESSEL = 'idlechurch_match';
// Name im Raum mit Freunden: Buchstaben, Zahlen und Leerzeichen, höchstens nameLang. Prüft Handy und Server gleich.
// ab 1.29.0 nur lateinische Buchstaben: Sonst gingen unsichtbare Zeichen (Figur ohne Namen) und fremde Schriften, die wie „Anna“ aussehen, aber nicht Anna sind
export const nameSauber = (s) => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[^A-Za-z0-9À-ÖØ-öø-ſ\s]/g, '').replace(/\s+/g, ' ').trim().slice(0, MATCH_NETZ.nameLang).trim();
// Mitten in der Runde ging die App zu (ab 1.29.0, Go Lukas 28.12.2026): So lange der Platz im Raum frei gehalten wird, führt ein Knopf zurück. p = { code, schluessel, seit } vom Gerät
export const rueckwegCode = (p, jetzt) => (typeof p?.code === 'string' && Number.isFinite(p.seit) && jetzt >= p.seit && jetzt - p.seit < MATCH_NETZ.platzHaltenMs ? p.code : null);
const ganz = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

export function matchStandPruefen(roh) {
  const s = roh && typeof roh === 'object' ? roh : {}, b = MATCH.bots, runden = ganz(s.runden);
  return {
    runden, siege: Math.min(runden, ganz(s.siege)),
    koennen: Number.isFinite(s.koennen) ? Math.min(b.schwer, Math.max(b.leicht, s.koennen)) : b.start,
    online: ganz(s.online), name: nameSauber(s.name), // Runden mit Freunden (zählen nicht in die Bilanz) und dein Name dabei
    offen: s.offen === true, // eine Runde läuft bzw. wurde mittendrin verlassen
    figur: typeof s.figur === 'string' && Object.keys(MATCH.figuren).includes(s.figur) ? s.figur : Object.keys(MATCH.figuren)[0],
  };
}
export function matchStandLesen(speicher) {
  try { return matchStandPruefen(JSON.parse(gemerkt(MATCH_SCHLUESSEL, speicher) || 'null')); } catch { return matchStandPruefen(null); }
}
export const matchStandSchreiben = (stand, speicher) => merken(MATCH_SCHLUESSEL, JSON.stringify(stand), speicher);

// Runde vorbei: zählen und die Bots anpassen (Sieg = schwerer, Letzter = leichter)
export const matchRundeZaehlen = (stand, platz) => ({ ...stand, offen: false, runden: stand.runden + 1, siege: stand.siege + (platz === 1 ? 1 : 0), koennen: botKoennenNach(stand.koennen, platz) });

// Mittendrin raus (Zur Kirche, App zu, Neuladen) zählt als Runde ohne Sieg. Das Können der Bots bleibt, sonst könnte man sie durch Weglaufen leichter machen.
export const matchRundeLaeuft = (stand) => ({ ...stand, offen: true });
export const matchAbbruchZaehlen = (stand) => (stand.offen ? { ...stand, offen: false, runden: stand.runden + 1 } : stand);
