// SYSTEM: Konto-Anfragen an Supabase (ab 0.21.0, Wunsch Lukas). Projekt „manna“, nur über RPCs:
//  - Benutzername + Passwort: idlechurch_registrieren / idlechurch_anmelden
//  - liefert ein eigenes Sitzungs-Token für Spielstand und Rangliste
//  (E-Mail-Login war ab Hotfix 0.22.0-3 aus und ist ab 0.36.0 ganz entfernt, Sicherheits-Check)
// Antworten der RPCs: { token, benutzername } bzw. { fehler: 'code' }. Netzfehler werfen.
import { rufen } from './rangliste.js';

export const registrieren = (name, passwort) => rufen('idlechurch_registrieren', { p_benutzername: name, p_passwort: passwort });
export const anmelden = (name, passwort) => rufen('idlechurch_anmelden', { p_benutzername: name, p_passwort: passwort });

export const spielstandLaden = (token) => rufen('idlechurch_spielstand_laden', { p_token: token });

export const spielstandSpeichern = (token, stand, zeit, basis, erzwingen = false, keepalive = false) =>
  rufen('idlechurch_spielstand_speichern', { p_token: token, p_spielstand: stand, p_zeit: zeit, p_basis: basis, p_erzwingen: erzwingen }, { keepalive });

// ab 0.56.0 (Wunsch Lukas): Server-Sicherungen des eigenen Kontos ansehen und selbst zurückholen
// → { liste: [{ id, erstellt (ms), prestige, karten }] } | { fehler }  bzw. { ok, spielstand, stand_zeit } | { fehler }
export const sicherungenLaden = (token) => rufen('idlechurch_sicherungen_liste', { p_token: token });
export const sicherungZurueckholen = (token, id) => rufen('idlechurch_sicherung_zurueckholen', { p_token: token, p_id: id });

export const abmelden = (token) => rufen('idlechurch_abmelden', { p_token: token });
// Feedback-Button (ab 0.23.0, Wunsch Lukas): nur eingeloggt, art 'bug' | 'wunsch', Text bis REGELN.feedbackMaxZeichen
// ab 0.38.0: bei Bugs zusätzlich Geräte-Infos (p_geraet, js/system/geraet.js); ohne geraet die alte Funktion mit 4 Werten
// ab 0.61.0 (Wunsch Lukas): Tipp auf „Kaufen“ der Diamanttruhe (Fake-Angebot) melden – mit Konto, falls angemeldet
export const diamantVersuchMelden = (token, version) => rufen('idlechurch_diamant_versuch', { p_token: token || '', p_version: version });
export const feedbackSenden = (token, art, text, version, geraet = '') => rufen('idlechurch_feedback_senden',
  geraet ? { p_token: token, p_art: art, p_text: text, p_version: version, p_geraet: geraet } : { p_token: token, p_art: art, p_text: text, p_version: version });
