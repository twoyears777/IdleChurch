// LOGIK: Konto und Spielstand in der Wolke (ab 0.21.0, Wunsch Lukas).
// Login per E-Mail-Code oder Benutzername + Passwort. Das Sitzungs-Token liegt auf dem Gerät
// (localStorage idlechurch_konto), getrennt vom Spielstand. Kein HTML, keine Texte, keine Farben.
import { lokal, merken, schreiben, vergessen } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)

const SCHLUESSEL = 'idlechurch_konto';

// Benutzername: 3–16 Zeichen, Buchstaben (mit Umlauten), Ziffern, _ . - (Annahme Claude; gleich wie in der Datenbank)
const NAME_MIN = 3;
export const NAME_MAX = 16;
const NAME_ZEICHEN = /^[A-Za-z0-9ÄÖÜäöüß_.-]+$/;
const PASSWORT_MIN = 8; // ab 0.22.1 (Sicherheits-Check, Vorschlag Claude): vorher 6; gilt nur für neue Konten
export const SYNC_ALLE_MS = 60 * 1000; // höchstens alle 60 s hochladen

// → { ok, name, fehler: 'kurz' | 'lang' | 'zeichen' | null }
export function benutzernamePruefen(text) {
  const name = String(text ?? '').trim();
  const laenge = [...name].length;
  if (laenge < NAME_MIN) return { ok: false, name, fehler: 'kurz' };
  if (laenge > NAME_MAX) return { ok: false, name, fehler: 'lang' };
  if (!NAME_ZEICHEN.test(name)) return { ok: false, name, fehler: 'zeichen' };
  return { ok: true, name, fehler: null };
}

export function passwortPruefen(text) {
  const pw = String(text ?? '');
  if (pw.length < PASSWORT_MIN) return { ok: false, fehler: 'kurz' };
  if (pw.length > 100) return { ok: false, fehler: 'lang' };
  return { ok: true, fehler: null };
}

// Vorschlag aus dem bisherigen Spitznamen (ab 0.12.0): Leerzeichen → _, andere Zeichen weg
export function benutzernameVorschlag(spitzname) {
  const name = String(spitzname ?? '').trim().replace(/\s+/g, '_').replace(/[^A-Za-z0-9ÄÖÜäöüß_.-]/g, '');
  return [...name].slice(0, NAME_MAX).join('');
}

// Kurze Übersicht für die Auswahl „welcher Spielstand?“ (stand = { lauf, dauerhaft, zuletzt })
export function standZusammenfassung(stand) {
  const d = stand?.dauerhaft || {};
  const l = stand?.lauf || {};
  const karten = Object.values(d.karten || {}).filter((k) => k && k.frei).length + Object.keys(d.mitarbeiter || {}).length;
  const stufen = Object.values(l.ministries || {}).reduce((s, m) => s + (Number(m?.stufe) || 0), 0);
  return {
    prestige: Math.floor(Number(d.prestige) || 0),
    segen: Math.floor(Number(d.segen) || 0),
    karten,
    stufen,
    zuletzt: Number(stand?.zuletzt) || 0,
  };
}

// Lohnt es sich, den Stand dieses Geräts zu behalten? (Annahme Claude: ab 1 Prestige, etwas Segen oder 10 Stufen)
export function nennenswert(stand) {
  const z = standZusammenfassung(stand);
  return z.prestige > 0 || z.segen > 0 || z.stufen >= 10;
}

// Prestige eines Stands (sinkt im Spiel nie → ein Stand mit weniger Prestige ist älter oder fremd)
export function prestigeVon(stand) {
  const p = Number(stand?.dauerhaft?.prestige);
  return Number.isFinite(p) ? p : 0;
}

// Erster Login auf diesem Gerät: 'hochladen' | 'uebernehmen' | 'fragen'
// ab 0.52.1 (Hotfix, Meldung Till67): fremd = der Stand auf dem Gerät gehört einem anderen Konto (vorher dort eingeloggt)
// → nie anbieten oder hochladen, sondern den Stand aus dem Konto nehmen
export function beimLogin(lokal, wolke, fremd = false) {
  if (!wolke || !wolke.dauerhaft) return 'hochladen';
  if (fremd) return 'uebernehmen';
  if (!nennenswert(lokal)) return 'uebernehmen';
  if (!nennenswert(wolke)) return 'hochladen';
  return 'fragen';
}

// Abgleich beim Start / Zurückkommen (Annahme Claude: das zuletzt gespielte Gerät gewinnt).
// wolkeZeit = Zeitstempel des Stands im Konto, bekanntZeit = zuletzt von diesem Gerät gesehener/hochgeladener,
// lokalZeit = letztes Speichern auf diesem Gerät vor dem Start bzw. vor dem Wechsel in den Hintergrund.
// → 'hochladen' | 'uebernehmen' | 'nichts'
// ab 0.69.0 (Code-Check Claude): gesendet = Zeiten eigener Hochlade-Versuche ohne Antwort. Kam die Antwort nie an
// (Funkloch, App im Hintergrund beendet), steht eine dieser Zeiten im Konto – das ist der eigene Stand, kein neuerer von
// einem anderen Gerät. Vorher wurde er dann „übernommen“ und alles seitdem Gespielte ging verloren.
export function abgleich({ wolkeZeit, bekanntZeit, lokalZeit, gesendet = [] }) {
  const w = Number(wolkeZeit) || 0;
  const b = Math.max(Number(bekanntZeit) || 0, eigenerStand(w, gesendet) ? w : 0);
  const l = Number(lokalZeit) || 0;
  if (!w) return 'hochladen';
  if (w <= b) return l > b ? 'hochladen' : 'nichts';
  return l > w ? 'hochladen' : 'uebernehmen'; // anderes Gerät hat inzwischen gespeichert
}

// Konflikt beim Hochladen (ein anderes Gerät hat inzwischen gespeichert): Hat dieses Gerät lange keinen Kontakt zum Konto
// gehabt (z. B. Stunden offline gespielt), steht viel ungesicherter Fortschritt auf dem Spiel → fragen statt still den
// Konto-Stand zu übernehmen. Kurz nach dem letzten Kontakt bleibt es beim stillen Übernehmen (zwei Geräte gleichzeitig offen).
export function konfliktFragen(letzterKontakt, jetzt, abMs) {
  return (Number(jetzt) || 0) - (Number(letzterKontakt) || 0) > abMs;
}

// ab 0.69.0: Steht im Konto ein Stand, den dieses Gerät selbst geschickt hat (Antwort nie angekommen)?
export function eigenerStand(wolkeZeit, gesendet) {
  const w = Number(wolkeZeit) || 0;
  return w > 0 && Array.isArray(gesendet) && gesendet.includes(w);
}

// Hochlade-Versuch merken (höchstens die letzten GESENDET_MAX)
export const GESENDET_MAX = 5;
export function gesendetMerken(gesendet, zeit) {
  return [...(Array.isArray(gesendet) ? gesendet : []), zeit].slice(-GESENDET_MAX);
}

// Hochladen fällig? Nur bei Änderungen und höchstens alle SYNC_ALLE_MS (sofort = Hintergrund/Abmelden)
export function syncFaellig({ geaendert, jetzt, zuletzt, sofort = false }) {
  if (!geaendert) return false;
  const z = Number(zuletzt) || 0;
  // ab 1.13.0 (Stabilitäts-Check): letzte Zeit liegt in der Zukunft (Geräteuhr wurde zurückgestellt) → fällig, statt bis
  // zum Einholen der Uhr gar nicht mehr hochzuladen
  return sofort || z > jetzt || jetzt - z >= SYNC_ALLE_MS;
}

export function minutenSeit(jetzt, zeit) {
  return Math.max(0, Math.floor((jetzt - zeit) / 60000));
}

// ab 0.52.1: Konto, dem der Spielstand auf diesem Gerät gehört (bleibt nach dem Abmelden stehen)
const BESITZER = 'idlechurch_besitzer';
const nameSchluessel = (name) => String(name ?? '').trim().toLowerCase();
export function besitzerLaden(speicher = lokal()) {
  try { return nameSchluessel(speicher?.getItem(BESITZER)); } catch { return ''; }
}
export function besitzerSpeichern(name, speicher = lokal()) {
  if (nameSchluessel(name)) merken(BESITZER, nameSchluessel(name), speicher);
}
// Gehört der Stand auf dem Gerät einem anderen Konto? (unbekannt = nein, wie bisher)
export function standFremd(benutzername, speicher = lokal()) {
  const b = besitzerLaden(speicher);
  return !!b && b !== nameSchluessel(benutzername);
}

// ---------- Konto auf dem Gerät ----------
// { token, benutzername, wolkeZeit, gesichert, frage } – frage = Auswahl „welcher Spielstand?“ noch offen
export function kontoPruefen(roh) {
  if (!roh || typeof roh !== 'object' || typeof roh.token !== 'string' || !/^[0-9a-f]{64}$/.test(roh.token)) return null;
  return {
    token: roh.token,
    benutzername: typeof roh.benutzername === 'string' ? roh.benutzername : '',
    wolkeZeit: Number(roh.wolkeZeit) > 0 ? Number(roh.wolkeZeit) : 0,
    gesichert: Number(roh.gesichert) > 0 ? Number(roh.gesichert) : 0,
    // ab 0.69.0: Zeiten eigener Hochlade-Versuche ohne Antwort (siehe abgleich)
    gesendet: Array.isArray(roh.gesendet) ? roh.gesendet.filter((t) => Number.isFinite(t) && t > 0).slice(-GESENDET_MAX) : [],
    frage: roh.frage === true,
    // ab 1.5.4: Zeit des letzten Admin-Eingriffs, den dieses Gerät schon übernommen hat (siehe wolke.js adminStand).
    // Neuer Name gegenüber 1.5.3 (adminZeit), damit Geräte den Stand mit 1.5.4 einmal neu holen und dabei aufräumen.
    adminFertig: Number(roh.adminFertig) > 0 ? Number(roh.adminFertig) : 0,
  };
}

export function kontoLaden(speicher = lokal()) {
  try { return kontoPruefen(JSON.parse(speicher?.getItem(SCHLUESSEL) || 'null')); } catch { return null; }
}

export function kontoSpeichern(konto, speicher = lokal()) {
  if (konto) schreiben(speicher, SCHLUESSEL, konto);
  else vergessen(SCHLUESSEL, speicher);
}
