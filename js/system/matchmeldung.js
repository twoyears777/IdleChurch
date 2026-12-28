// SYSTEM: Runden DESERT an die Datenbank melden (ab 1.28.0). Nur mit Konto und nur, solange der Schalter „matchdaten“ an ist (js/start.js setzt dann <html data-match-daten="an">).
// Testphase (Entscheidung Lukas 28.12.2026): Gilt auch ohne „Nutzungsdaten teilen“, dafür steht der Hinweis TEXTE.match.daten auf der Startseite und im Raum.
// Die Seite für Eingeladene (data-allein) meldet nie selbst: Sie hat keinen Zugang zur Datenbank. Gäste stehen in der Meldung ihrer Mitspieler.
import { rufen } from './rangliste.js';
import { aktuelleVersion } from './update.js';
import { kontoLaden } from '../logik/konto.js';
import { rundeMeldung } from '../logik/matchmeldung.js';

const NOCHMAL_MS = [0, 4000, 15000]; // kurz kein Netz: Sonst sähe eine fertige Runde aus wie abgebrochen
export const matchDatenAn = () => document.documentElement.dataset.matchDaten === 'an' && !('allein' in document.documentElement.dataset) && !!kontoLaden();

export async function rundeMelden(runde, ergebnis = null) {
  if (!matchDatenAn()) return;
  const p_runde = rundeMeldung({ ...runde, version: aktuelleVersion() }, ergebnis);
  for (const ms of NOCHMAL_MS) {
    if (ms) await new Promise((weiter) => { setTimeout(weiter, ms); });
    const token = kontoLaden()?.token; if (!token) return;
    try { await rufen('idlechurch_match_melden', { p_token: token, p_runde }, { keepalive: true }); return; } catch { /* offline: gleich noch einmal, sonst fehlt die Runde eben */ }
  }
}
