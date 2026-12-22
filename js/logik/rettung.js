// LOGIK: Spielstand-Kopien auf dem Gerät (ab 0.52.3, Wunsch Lukas 06.12.2026, Meldung Till67).
// Liegt auf dem Gerät eine Kopie mit mehr Prestige als der aktuelle Stand (Prestige sinkt im Spiel nie), zeigt js/start.js
// vor dem Spielstart die Hilfsseite „Spielstand retten“ (rettung/). Kein HTML, keine Texte, keine Farben.
import { lokal, schreiben, paarSchreiben, STAND } from './ablage.js';

const AKTUELL = STAND.dauerhaft;
const LAUF = STAND.lauf;
const ZULETZT = 'idlechurch_zuletzt';
const VORHER = 'idlechurch_rettung_vorher';  // Stand vor der letzten Rettung
const VOR_WOLKE = 'idlechurch_vor_wolke';
const GESEHEN = 'idlechurch_rettung_gesehen'; // Kopien, die der Spieler schon gesehen und nicht gewollt hat
export const TAGE = 'idlechurch_tage'; // ab 0.54.0: Tagessicherungen (speicher.js → tagesSicherung); key = idlechurch_tage#JJJJ-MM-TT
const KOPIEN = ['idlechurch_sicherung', VOR_WOLKE, STAND.kaputt, VORHER];

const obj = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
const zahl = (w) => (Number.isFinite(Number(w)) ? Number(w) : 0);
function lesen(speicher, k) { try { return JSON.parse(speicher?.getItem(k) || 'null'); } catch { return null; } }
export const prestige = (stand) => Math.floor(zahl(stand?.dauerhaft?.prestige));
const signatur = (k) => `${k.key}:${prestige(k)}:${k.zuletzt}`;

// Alle Stände auf dem Gerät: zuerst der aktuelle (aktuell: true), dann die Kopien. → [{ key, lauf, dauerhaft, zuletzt, aktuell }]
export function standKopien(speicher = lokal()) {
  const liste = [];
  const d = lesen(speicher, AKTUELL);
  if (obj(d)) liste.push({ key: AKTUELL, lauf: lesen(speicher, LAUF), dauerhaft: d, zuletzt: Math.floor(zahl(lesen(speicher, ZULETZT))), aktuell: true });
  for (const key of KOPIEN) {
    const w = lesen(speicher, key);
    if (obj(w) && obj(w.dauerhaft)) liste.push({ key, lauf: w.lauf, dauerhaft: w.dauerhaft, zuletzt: Math.floor(zahl(w.zuletzt)), aktuell: false });
  }
  const tage = lesen(speicher, TAGE);
  for (const t of (Array.isArray(tage) ? tage : []).slice().reverse()) { // neueste zuerst
    if (obj(t) && typeof t.tag === 'string' && obj(t.dauerhaft)) liste.push({ key: `${TAGE}#${t.tag}`, lauf: t.lauf, dauerhaft: t.dauerhaft, zuletzt: Math.floor(zahl(t.zuletzt)), aktuell: false });
  }
  return liste;
}

// Vollständige Kopien mit mehr Prestige als der aktuelle Stand
export function bessereKopien(speicher = lokal()) {
  const alle = standKopien(speicher);
  const jetzt = prestige(alle.find((s) => s.aktuell));
  return alle.filter((s) => !s.aktuell && obj(s.lauf) && prestige(s) > jetzt);
}

// Hilfsseite vor dem Spielstart zeigen? (bessere Kopie da, die der Spieler noch nicht abgelehnt hat)
export function rettungNoetig(speicher = lokal()) {
  if (!speicher) return false;
  const g = lesen(speicher, GESEHEN);
  const gesehen = Array.isArray(g) ? g : [];
  return bessereKopien(speicher).some((k) => !gesehen.includes(signatur(k)));
}

// Spieler will keine der Kopien („Zurück zum Spiel“) → für diese Kopien nicht mehr fragen
export function rettungGesehen(speicher = lokal()) {
  if (!speicher) return false;
  const v = lesen(speicher, VOR_WOLKE); // sonst holt speicher.js → vorWolkeZurueckholen die Kopie doch noch zurück
  if (obj(v) && !v.geprueft) schreiben(speicher, VOR_WOLKE, { ...v, geprueft: true });
  return schreiben(speicher, GESEHEN, bessereKopien(speicher).map(signatur));
}

// ab 1.5.4 (Wunsch Lukas 16.12.2026): Nach einem Admin-Eingriff alle Kopien auf dem Gerät löschen (Sicherungskopie, Kopie vor
// der Übernahme, kaputter Stand, Stand vor der Rettung, Tagessicherungen), damit „Spielstand retten“ den alten Stand nicht
// mehr anbietet. Der aktuelle Stand bleibt. Nach standUebernehmen aufrufen (das legt selbst Kopien an).
export function kopienLoeschen(speicher = lokal()) {
  if (!speicher) return false;
  for (const k of [...KOPIEN, TAGE, GESEHEN]) { try { speicher.removeItem(k); } catch { /* egal */ } }
  return true;
}

// Nach dem Übernehmen eines Konto-Stands (main.js und event.js). Admin-Eingriff: Kopien weg. Selbst gewählt oder
// Tempo-Sperre: Kopien bleiben, die Hilfsseite kommt für sie aber nicht von selbst. Sonst: nichts.
export function kopienNachUebernahme(gewaehlt, admin, speicher = lokal()) {
  if (admin === 'admin') kopienLoeschen(speicher);
  else if (gewaehlt) rettungGesehen(speicher);
}

// Kopie wiederherstellen; der bisherige Stand wird nach idlechurch_rettung_vorher kopiert. → true, wenn geschrieben
export function kopieWiederherstellen(kopie, speicher = lokal(), jetzt = Date.now()) {
  if (!speicher || !kopie || !obj(kopie.lauf) || !obj(kopie.dauerhaft)) return false;
  const vorher = { lauf: lesen(speicher, LAUF), dauerhaft: lesen(speicher, AKTUELL), zuletzt: Math.floor(zahl(lesen(speicher, ZULETZT))) };
  // Lauf + Dauerhaft nur zusammen; klappt es nicht (Speicher voll), bleiben Stand und Kopien, wie sie sind
  if (!paarSchreiben(speicher, kopie)) return false;
  if (obj(vorher.dauerhaft)) schreiben(speicher, VORHER, vorher);
  const ok = schreiben(speicher, ZULETZT, jetzt); // neuer als das Konto → wird hochgeladen
  const v = lesen(speicher, VOR_WOLKE); // nicht automatisch zurücktauschen (speicher.js → vorWolkeZurueckholen)
  if (ok && obj(v)) schreiben(speicher, VOR_WOLKE, { ...v, geprueft: true });
  return ok;
}
