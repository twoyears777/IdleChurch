// ADMIN – Server: Login und die eine Admin-Funktion idlechurch_admin(token, aktion, daten).
// Das Token liegt nur im Tab (sessionStorage) – Tab zu = abgemeldet. Der Server prüft jede Anfrage selbst.
import { rufen } from '../../js/system/rangliste.js';
import { sitzung as sitzungsSpeicher, schreiben, vergessen } from '../../js/logik/ablage.js';

const MERKEN = 'idlechurch_admin';
const WARTEN = 20000;
let sitzung = null;
try { sitzung = JSON.parse(sessionStorage.getItem(MERKEN) || 'null'); } catch { sitzung = null; }
let beiAblauf = () => {};

export const angemeldet = () => !!sitzung?.token;
export const adminName = () => sitzung?.name || '';
export function ablaufMelden(fn) { beiAblauf = fn; }

function merken(s) {
  sitzung = s;
  if (s) schreiben(sitzungsSpeicher(), MERKEN, s);
  else vergessen(MERKEN, sitzungsSpeicher());
}

export async function anmelden(name, passwort) {
  const r = await rufen('idlechurch_admin_anmelden', { p_benutzername: name, p_passwort: passwort }, { warten: WARTEN });
  if (r?.token) { merken({ token: r.token, name: r.benutzername }); return { ok: true }; }
  return { fehler: r?.fehler || 'unbekannt' };
}

export async function abmelden() {
  const token = sitzung?.token;
  merken(null);
  if (token) { try { await rufen('idlechurch_admin_abmelden', { p_token: token }); } catch { /* kein Netz: hier ist schon abgemeldet, das Token läuft serverseitig ab */ } }
}

// Liefert die Antwort des Servers; bei abgelaufener Sitzung wird lokal abgemeldet (Fehler 'sitzung')
export async function admin(aktion, daten = {}) {
  if (!sitzung?.token) { beiAblauf(); throw new Error('sitzung'); }
  const r = await rufen('idlechurch_admin', { p_token: sitzung.token, p_aktion: aktion, p_daten: daten }, { warten: WARTEN });
  if (r && !Array.isArray(r) && r.fehler === 'sitzung') { merken(null); beiAblauf(); throw new Error('sitzung'); }
  return r;
}

// ab 0.84.0: Spiel teilen – anonyme Zähler (eigene RPC idlechurch_admin_teilen, prüft die Sitzung selbst)
export async function adminTeilen() {
  if (!sitzung?.token) { beiAblauf(); throw new Error('sitzung'); }
  const r = await rufen('idlechurch_admin_teilen', { p_token: sitzung.token }, { warten: WARTEN });
  if (r && !Array.isArray(r) && r.fehler === 'sitzung') { merken(null); beiAblauf(); throw new Error('sitzung'); }
  return r;
}

// ab 1.35.0: Einstieg neuer Spieler – anonyme Zähler (eigene RPC idlechurch_admin_einstieg, prüft die Sitzung selbst)
export async function adminEinstieg() {
  if (!sitzung?.token) { beiAblauf(); throw new Error('sitzung'); }
  const r = await rufen('idlechurch_admin_einstieg', { p_token: sitzung.token }, { warten: WARTEN });
  if (r && !Array.isArray(r) && r.fehler === 'sitzung') { merken(null); beiAblauf(); throw new Error('sitzung'); }
  return r;
}

// ab 0.87.0: Spezial-Tester – Rolle + Freigaben je Schalter (eigene RPC idlechurch_admin_spezial, prüft die Sitzung selbst)
// aktion: 'liste' | 'rolle_setzen' { konto, an } | 'freigabe_setzen' { konto, name, an }
export async function adminSpezial(aktion, daten = {}) {
  if (!sitzung?.token) { beiAblauf(); throw new Error('sitzung'); }
  const r = await rufen('idlechurch_admin_spezial', { p_token: sitzung.token, p_aktion: aktion, p_daten: daten }, { warten: WARTEN });
  if (r && !Array.isArray(r) && r.fehler === 'sitzung') { merken(null); beiAblauf(); throw new Error('sitzung'); }
  return r;
}

// ab 0.92.0: eigene RPCs mit gleicher Sitzungs-Prüfung
async function eigeneRpc(name, parameter) {
  if (!sitzung?.token) { beiAblauf(); throw new Error('sitzung'); }
  const r = await rufen(name, { p_token: sitzung.token, ...parameter }, { warten: WARTEN });
  if (r && !Array.isArray(r) && r.fehler === 'sitzung') { merken(null); beiAblauf(); throw new Error('sitzung'); }
  return r;
}

// ab 0.92.0: Event-Kalender (RPC idlechurch_admin_kalender)
// aktion: 'liste' | 'anlegen' { event, vorlage, start, ende, rangliste_ende, belohnung_bis, belohnungen? } | 'belohnungen' { event, belohnungen } | 'loeschen' { event }
export const adminKalender = (aktion, daten = {}) => eigeneRpc('idlechurch_admin_kalender', { p_aktion: aktion, p_daten: daten });

// ab 1.43.0: Ideen für Minispiele (RPC idlechurch_admin_spielideen)
// aktion: 'zahl' → { offen } | 'liste' { status } | 'setzen' { id, status?, notiz? } | 'live' { id } (500 Segen, einmal)
export const adminSpielideen = (aktion, daten = {}) => eigeneRpc('idlechurch_admin_spielideen', { p_aktion: aktion, p_daten: daten });

// ab 1.45.0: Hiram, automatische Bugfixes (RPC idlechurch_admin_hiram)
// aktion: 'stand' | 'an' { an } | 'schluessel' → { neu } (nur einmal) | 'wecker' { aufgabe, token } | 'probe' → { ergebnis }
export const adminHiram = (aktion, daten = {}) => eigeneRpc('idlechurch_admin_hiram', { p_aktion: aktion, p_daten: daten });

// ab 0.92.0: Update-Meldung an alle Konten (großes Update-Fenster im Spiel) { titel, text } → { ok, verschickt }
export const adminUpdateMeldung = (daten) => eigeneRpc('idlechurch_admin_update_meldung', { p_daten: daten });

// ab 0.95.0: Schalter planen (RPC idlechurch_admin_schalter_plan)
// aktion: 'liste' → [{ name, um, titel, text }] | 'planen' { name, um, titel?, text? } | 'loeschen' { name }
export const adminSchalterPlan = (aktion, daten = {}) => eigeneRpc('idlechurch_admin_schalter_plan', { p_aktion: aktion, p_daten: daten });

// ab 1.0.0: Notizen zu Charakteren/Ministries (RPCs idlechurch_admin_notizen_laden / idlechurch_admin_notiz_speichern)
// laden → { notizen: [{ art, schluessel, text, geaendert }] }; speichern (leerer Text = löschen) → { ok } | { fehler }
export const adminNotizenLaden = () => eigeneRpc('idlechurch_admin_notizen_laden', {});
export const adminNotizSpeichern = (art, schluessel, text) => eigeneRpc('idlechurch_admin_notiz_speichern', { p_art: art, p_schluessel: schluessel, p_text: text });

// ab 1.9.0: Spielsitzungen + angemeldete Geräte eines Kontos (RPC idlechurch_admin_spielsitzungen)
// → { sitzungen: [{ start, ende, geraet }], geraete: [{ nr, erstellt, zuletzt }] }
export const adminSpielsitzungen = (konto) => eigeneRpc('idlechurch_admin_spielsitzungen', { p_konto: konto });
// ab 1.17.0: Fehler & Abstürze (RPC idlechurch_admin_fehler) → { liste, tage, versionen }
export const adminFehler = (tage) => eigeneRpc('idlechurch_admin_fehler', { p_tage: tage });
// ab 1.28.0: DESERT, wer mit wem gespielt hat (werkzeuge/sql/supabase-1.28.0-match-daten.sql)
export const adminMatch = (tage) => eigeneRpc('idlechurch_admin_match', { p_tage: tage });
