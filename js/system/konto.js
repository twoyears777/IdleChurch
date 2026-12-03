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

export const abmelden = (token) => rufen('idlechurch_abmelden', { p_token: token });
// Feedback-Button (ab 0.23.0, Wunsch Lukas): nur eingeloggt, art 'bug' | 'wunsch', Text bis REGELN.feedbackMaxZeichen
export const feedbackSenden = (token, art, text, version) => rufen('idlechurch_feedback_senden', { p_token: token, p_art: art, p_text: text, p_version: version });
