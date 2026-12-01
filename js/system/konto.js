// SYSTEM: Konto-Anfragen an Supabase (ab 0.21.0, Wunsch Lukas). Projekt „manna“, nur über RPCs:
//  - Benutzername + Passwort: idlechurch_registrieren / idlechurch_anmelden
//  - E-Mail ohne Passwort: Supabase Auth schickt einen Code (kein Link – der würde auf dem iPhone in Safari
//    statt in der Homebildschirm-App aufgehen), danach idlechurch_email_anmelden mit dem Access-Token
//  - beide Wege liefern dasselbe eigene Sitzungs-Token für Spielstand und Rangliste
// Antworten der RPCs: { token, benutzername } bzw. { fehler: 'code' }. Netzfehler werfen.
import { rufen, PROJEKT } from './rangliste.js';

const AUTH = PROJEKT + '/auth/v1/';

export const registrieren = (name, passwort) => rufen('idlechurch_registrieren', { p_benutzername: name, p_passwort: passwort });
export const anmelden = (name, passwort) => rufen('idlechurch_anmelden', { p_benutzername: name, p_passwort: passwort });

// Code per E-Mail anfordern. → { ok } oder { fehler: 'zu_oft' | 'email' }
export async function emailCodeSenden(email) {
  try {
    await rufen('otp', { email, create_user: true }, { adresse: AUTH + 'otp' });
    return { ok: true };
  } catch (f) {
    if (f.status === 429) return { fehler: 'zu_oft' };
    if (f.status >= 400 && f.status < 500) return { fehler: 'email' };
    throw f;
  }
}

// Code prüfen → { zugang } (Access-Token, nur kurz im Speicher) oder { fehler: 'code' | 'zu_oft' }
export async function emailCodePruefen(email, code) {
  try {
    const r = await rufen('verify', { type: 'email', email, token: code }, { adresse: AUTH + 'verify' });
    return r?.access_token ? { zugang: r.access_token } : { fehler: 'code' };
  } catch (f) {
    if (f.status === 429) return { fehler: 'zu_oft' };
    if (f.status >= 400 && f.status < 500) return { fehler: 'code' };
    throw f;
  }
}

// Mit bestätigter E-Mail einloggen; ohne Konto kommt { fehler: 'name_noetig' }, dann mit Benutzername nochmal
export const emailAnmelden = (zugang, name = null) => rufen('idlechurch_email_anmelden', { p_benutzername: name }, { zugang });

// Supabase-Sitzung wird nach dem Verknüpfen nicht mehr gebraucht (eigenes Token übernimmt)
export function emailAbmelden(zugang) {
  return rufen('logout', {}, { adresse: AUTH + 'logout', zugang }).catch(() => {});
}

export const spielstandLaden = (token) => rufen('idlechurch_spielstand_laden', { p_token: token });

export const spielstandSpeichern = (token, stand, zeit, basis, erzwingen = false, keepalive = false) =>
  rufen('idlechurch_spielstand_speichern', { p_token: token, p_spielstand: stand, p_zeit: zeit, p_basis: basis, p_erzwingen: erzwingen }, { keepalive });

export const abmelden = (token) => rufen('idlechurch_abmelden', { p_token: token });
// Feedback-Button (ab 0.23.0, Wunsch Lukas): nur eingeloggt, art 'bug' | 'wunsch', Text bis REGELN.feedbackMaxZeichen
export const feedbackSenden = (token, art, text, version) => rufen('idlechurch_feedback_senden', { p_token: token, p_art: art, p_text: text, p_version: version });
