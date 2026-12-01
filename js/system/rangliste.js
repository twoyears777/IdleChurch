// ARCHITEKTUR: Verbindung zur gemeinsamen Rangliste (ab 0.12.0, Wunsch Lukas).
// Kleine Tabelle bei Supabase (Projekt „manna“, Tabelle idlechurch_rangliste), nur über zwei Funktionen erreichbar:
//  - idlechurch_eintragen: eigenen Eintrag anlegen/ändern (nur mit dem Geheimnis dieses Geräts)
//  - idlechurch_rangliste_lesen: die besten N und die eigene Platzierung (ohne Kennungen anderer)
// Der Schlüssel ist der öffentliche (publishable) Schlüssel, er darf im Code stehen.
// Ab 0.21.0 (Wunsch Lukas): Rangliste nur noch für eingeloggte Spieler (idlechurch_rangliste_konten, Name = Benutzername).
// idlechurch_eintragen/idlechurch_rangliste_lesen (alte Rangliste bis 0.20.0) sind ab 0.22.1 gesperrt (Sicherheits-Check).

export const PROJEKT = 'https://atdfiktajxmhjqrhwgbb.supabase.co';
const SERVER = PROJEKT + '/rest/v1/rpc/';
export const SCHLUESSEL = 'sb_publishable_XVvHrzG_pDKErkF37hsN4A_NYzt-Dc-';
const WARTEN_MS = 8000;

// zugang = Access-Token von Supabase Auth (nur beim E-Mail-Login), keepalive = beim Wechsel in den Hintergrund
export async function rufen(funktion, daten, { zugang = null, keepalive = false, adresse = SERVER + funktion } = {}) {
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), WARTEN_MS);
  try {
    const headers = { apikey: SCHLUESSEL, 'Content-Type': 'application/json' };
    if (zugang) headers.Authorization = 'Bearer ' + zugang;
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
  } finally {
    clearTimeout(uhr);
  }
}

// ab 0.21.0: Rangliste der Konten. token = Sitzung (für „ich“), ohne Login null → [{ platz, spitzname, prestige, ich }]
export async function lesenKonten(token, anzahl) {
  const liste = await rufen('idlechurch_rangliste_konten', { p_token: token || null, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}

// ab 0.23.0: Prestige-Zeiten fürs Balancing (Tabelle idlechurch_prestige_zeiten, nur per RPC). Fehler werden still geschluckt.
export function prestigeZeitMelden(kennung, name, nummer, echtzeitH, aktivH, version) {
  return rufen('idlechurch_prestige_zeit_melden', {
    p_kennung: kennung, p_name: name, p_prestige: nummer, p_echtzeit_h: echtzeitH, p_aktiv_h: aktivH, p_version: version,
  }, { keepalive: true }).catch(() => null);
}
