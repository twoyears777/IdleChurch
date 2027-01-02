// ARCHITEKTUR: Server-Aufrufe zu Supabase (rufen) – ursprünglich für die gemeinsame Rangliste (ab 0.12.0, Wunsch Lukas).
// Kleine Tabelle bei Supabase (Projekt „manna“, Tabelle idlechurch_rangliste), nur über zwei Funktionen erreichbar:
//  - idlechurch_eintragen: eigenen Eintrag anlegen/ändern (nur mit dem Geheimnis dieses Geräts)
//  - idlechurch_rangliste_lesen: die besten N und die eigene Platzierung (ohne Kennungen anderer)
// Der Schlüssel ist der öffentliche (publishable) Schlüssel, er darf im Code stehen.
// Ab 0.21.0 (Wunsch Lukas): Rangliste nur noch für eingeloggte Spieler (idlechurch_rangliste_konten, Name = Benutzername).
// idlechurch_eintragen/idlechurch_rangliste_lesen (alte Rangliste bis 0.20.0) waren ab 0.22.1 gesperrt, ab 0.36.0 gelöscht.

export const PROJEKT = 'https://atdfiktajxmhjqrhwgbb.supabase.co';
const SERVER = PROJEKT + '/rest/v1/rpc/';
export const SCHLUESSEL = 'sb_publishable_XVvHrzG_pDKErkF37hsN4A_NYzt-Dc-';
const WARTEN_MS = 8000;

// keepalive = beim Wechsel in den Hintergrund
// warten (ab 0.73.0): eigene Wartezeit, z. B. für die KI-Sprüche (Edge Function, dauert länger)
export async function rufen(funktion, daten, { keepalive = false, adresse = SERVER + funktion, warten = WARTEN_MS } = {}) {
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), warten);
  try {
    const headers = { apikey: SCHLUESSEL, 'Content-Type': 'application/json' };
    const antwort = await fetch(adresse, {
      method: 'POST',
      headers,
      body: JSON.stringify(daten),
      signal: abbruch.signal,
      keepalive,
    });
    if (!antwort.ok) { const f = new Error(funktion + ': ' + antwort.status); f.status = antwort.status; throw f; }
    const text = await antwort.text();
    return text ? JSON.parse(text) : null;
  } catch (fehler) {
    // alles hier ist Netz/Server (offline, Zeitlimit, HTTP-Status, kaputte Antwort) → für netzOderMelden() markieren
    if (fehler && typeof fehler === 'object') fehler.netz = true;
    throw fehler;
  } finally {
    clearTimeout(uhr);
  }
}

// ab 0.21.0: Rangliste der Konten. token = Sitzung (für „ich“), ohne Login null → [{ platz, spitzname, prestige, ich }]
export async function lesenKonten(token, anzahl) {
  const liste = await rufen('idlechurch_rangliste_konten', { p_token: token || null, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}

// ab 0.34.0 (Profil-Karte, Wunsch Lukas): Spielwerte eines Spielers aus der Rangliste, ohne Login lesbar.
// → { name, prestige, platz, stufen, ministries: { id: level }, charaktere: { id: level } } oder null (Name unbekannt)
export function profilLesen(name) {
  return rufen('idlechurch_profil', { p_name: name });
}

// ab 0.23.0: Prestige-Zeiten fürs Balancing (Tabelle idlechurch_prestige_zeiten, nur per RPC). Fehler werden still geschluckt.
// ab 0.56.0 (Variante A, Lukas): ohne Geräte-Kennung und Spitzname – nur Nummer, Zeiten, Version
// (Server: werkzeuge/sql/supabase-0.56.0-sicherheit.sql, Grenze je Gerät über den IP-Hash)
export function prestigeZeitMelden(nummer, echtzeitH, aktivH, version) {
  return rufen('idlechurch_prestige_zeit_melden', {
    p_prestige: nummer, p_echtzeit_h: echtzeitH, p_aktiv_h: aktivH, p_version: version,
  }, { keepalive: true }).catch(() => null);
}

// ab 0.24.0 (Event-Rangliste, Wunsch Lukas): gesammelte Sterne melden, Rangliste lesen, Belohnung prüfen/abholen.
// Nur eingeloggt (token). Zeitgrenzen prüft der Server (Tabelle idlechurch_events). Fehler beim Melden werden still geschluckt.
export function eventSterneMelden(token, eventId, sterne) {
  return rufen('idlechurch_event_sterne_melden', { p_token: token, p_event: eventId, p_sterne: sterne }, { keepalive: true }).catch(() => null);
}
export async function eventRanglisteLesen(token, eventId, anzahl) {
  const liste = await rufen('idlechurch_event_rangliste_lesen', { p_token: token || null, p_event: eventId, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}
export function eventBelohnungPruefen(token, eventId) {
  return rufen('idlechurch_event_belohnung', { p_token: token, p_event: eventId });
}
export function eventBelohnungAbholen(token, eventId) {
  return rufen('idlechurch_event_belohnung_abholen', { p_token: token, p_event: eventId });
}

// ab 0.40.4 (Wunsch Lukas): Meldung an genau diesen Spieler (Tabelle idlechurch_meldungen, Lukas trägt sie ein).
// → { id, titel, text, knopf } | { keine: true } | { fehler }
export function persoenlicheMeldungHolen(token) {
  return rufen('idlechurch_meldung_holen', { p_token: token, p_mit_bild: true, p_mit_geschenk: true, p_mit_booster: true, p_mit_frage: true, p_mit_reset: true }); // ab 1.1.0 auch Meldungen, die eine Abklingzeit zurücksetzen // ab 0.76.0 auch Frage-Meldungen (Ja/Nein) // ab 0.42.0: auch Meldungen mit Bild (ältere Versionen bekommen nur welche ohne); ab 0.62.1 auch mit Geschenk; ab 0.75.0 mit Booster-Pack
}
// ab 0.75.0 (Wunsch Lukas „wirklich nur 1x“): Booster-Pack einlösen – der Server lässt das je Meldung nur einmal zu
// → { ok: true } | { schon: true } | { fehler }
export function meldungEinloesen(token, id) {
  return rufen('idlechurch_meldung_einloesen', { p_token: token, p_id: id });
}
// ab 0.76.0 (Wunsch Lukas): Antwort auf eine Frage-Meldung ('ja'/'nein'); setzt zugleich „gesehen“
export function meldungAntworten(token, id, antwort) {
  return rufen('idlechurch_meldung_antworten', { p_token: token, p_id: id, p_antwort: antwort }, { keepalive: true }).catch(() => null);
}
export function persoenlicheMeldungGesehen(token, id) {
  return rufen('idlechurch_meldung_gesehen', { p_token: token, p_id: id }, { keepalive: true }).catch(() => null);
}

// ab 1.15.0 (Minispiel Himmelfahrt, Wunsch Lukas 21.12.2026): eigene Höhe melden (nur eingeloggt, Server behält den höchsten Wert)
// und Rangliste lesen → [{ platz, spitzname, hoehe, ich }]. Server: werkzeuge/sql/supabase-1.15.0-himmelfahrt.sql.
export function himmelfahrtMelden(token, hoehe) {
  return rufen('idlechurch_himmelfahrt_melden', { p_token: token, p_hoehe: hoehe }, { keepalive: true }).catch(() => null);
}
export async function himmelfahrtRanglisteLesen(token, anzahl) {
  const liste = await rufen('idlechurch_himmelfahrt_rangliste', { p_token: token || null, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}

// ab 1.44.0 (Minispiel Salomos Tempel): eigene Punkte melden und Rangliste lesen → [{ platz, spitzname, punkte, ich }].
// Server: werkzeuge/sql/supabase-1.44.0-tempel.sql
export function tempelMelden(token, punkte) {
  return rufen('idlechurch_tempel_melden', { p_token: token, p_punkte: punkte }, { keepalive: true }).catch(() => null);
}
export async function tempelRanglisteLesen(token, anzahl) {
  const liste = await rufen('idlechurch_tempel_rangliste', { p_token: token || null, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}
