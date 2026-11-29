// ARCHITEKTUR: Verbindung zur gemeinsamen Rangliste (ab 0.12.0, Wunsch Lukas).
// Kleine Tabelle bei Supabase (Projekt „manna“, Tabelle idlechurch_rangliste), nur über zwei Funktionen erreichbar:
//  - idlechurch_eintragen: eigenen Eintrag anlegen/ändern (nur mit dem Geheimnis dieses Geräts)
//  - idlechurch_rangliste_lesen: die besten N und die eigene Platzierung (ohne Kennungen anderer)
// Der Schlüssel ist der öffentliche (publishable) Schlüssel, er darf im Code stehen.

const SERVER = 'https://atdfiktajxmhjqrhwgbb.supabase.co/rest/v1/rpc/';
const SCHLUESSEL = 'sb_publishable_XVvHrzG_pDKErkF37hsN4A_NYzt-Dc-';
const WARTEN_MS = 8000;

async function rufen(funktion, daten) {
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), WARTEN_MS);
  try {
    const antwort = await fetch(SERVER + funktion, {
      method: 'POST',
      headers: { apikey: SCHLUESSEL, 'Content-Type': 'application/json' },
      body: JSON.stringify(daten),
      signal: abbruch.signal,
    });
    if (!antwort.ok) throw new Error(funktion + ': ' + antwort.status);
    const text = await antwort.text();
    return text ? JSON.parse(text) : null;
  } finally {
    clearTimeout(uhr);
  }
}

export function eintragen(profil, prestige) {
  return rufen('idlechurch_eintragen', {
    p_kennung: profil.kennung, p_geheim: profil.geheim, p_spitzname: profil.spitzname, p_prestige: prestige,
  });
}

// → [{ platz, spitzname, prestige, ich }]
export async function lesen(kennung, anzahl) {
  const liste = await rufen('idlechurch_rangliste_lesen', { p_kennung: kennung, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}
