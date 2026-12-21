// ARCHITEKTUR: Absturz-Melder – reine Regeln (ab 1.17.0, Performance-/Stabilitäts-Update, Go Lukas „9 ja unbedingt“).
// Senden/Speichern/Ereignisse: js/system/absturz.js. Server: werkzeuge/sql/supabase-1.17.0-fehler.sql.
// Idee „Lebenszeichen“: solange die App sichtbar ist, steht in localStorage { sichtbar: true, zuletzt, … }.
// Geht sie normal in den Hintergrund oder wird geschlossen, wird sichtbar=false. Findet der nächste Start noch
// sichtbar=true, wurde die App hart beendet (iOS: Speicher voll → „wiederholt ein Problem aufgetreten“, Whitescreen).

export const VERLAUF_MAX = 6;       // letzte Aktionen im Bericht
export const PUFFER_MAX = 10;       // ungesendete Meldungen höchstens
export const PRO_SITZUNG_MAX = 5;   // Laufzeitfehler pro Sitzung höchstens
export const ALT_MAX_MS = 7 * 24 * 3600 * 1000; // ältere Lebenszeichen ignorieren
export const HAENGER_MS = 8000;     // Takt so viel zu spät (sichtbar) → Hänger

export const OHNE_FOKUS = 'ohne Fokus'; // Marke vorn in der Absturz-Meldung (ab 1.20.0)
export function ohneFokus(meldung) { return String(meldung || '').startsWith(OHNE_FOKUS); }

// Aktion in den Verlauf: gleiche hintereinander zusammenfassen („kaufen×20“)
export function verlaufMerken(verlauf, name) {
  const letzt = verlauf[verlauf.length - 1];
  if (letzt && letzt.n === name) letzt.x++;
  else { verlauf.push({ n: name, x: 1 }); if (verlauf.length > VERLAUF_MAX) verlauf.shift(); }
  return verlauf;
}
export function verlaufText(verlauf) {
  return (verlauf || []).map((v) => (v.x > 1 ? `${v.n}×${v.x}` : v.n)).join(' › ').slice(0, 400);
}

// Lebenszeichen vom letzten Mal auswerten → Absturz-Meldung oder null
export function lebtAuswerten(alt, jetzt) {
  if (!alt || alt.sichtbar !== true || typeof alt.zuletzt !== 'number') return null;
  if (jetzt - alt.zuletzt > ALT_MAX_MS || alt.zuletzt > jetzt + 60000) return null;
  // ab 1.20.0: hatte die App zuletzt keinen Fokus mehr (App-Umschalter, Mitteilungszentrale …), wurde sie evtl. nur
  // weggewischt statt abzustürzen → Hinweis vorn in der Meldung (Admin-Reiter zeigt „evtl. weggewischt“)
  const last = String(alt.info || (alt.speicher ? `Speicher ${alt.speicher} MB` : '')); // info ab 1.17.1
  return {
    art: 'absturz',
    version: String(alt.version || ''),
    ansicht: String(alt.ansicht || ''),
    verlauf: String(alt.verlauf || ''),
    meldung: (alt.fokus === false ? [OHNE_FOKUS, last].filter(Boolean).join(' · ') : last).slice(0, 400),
    laufzeit_sek: Math.max(0, Math.round(((alt.zuletzt || 0) - (alt.start || alt.zuletzt || 0)) / 1000)),
  };
}

// ab 1.17.1 (Hotfix iPhone-Abstürze): Last-Hinweis fürs Lebenszeichen – Safari kennt keinen Speicherwert, daher zählen wir selbst:
// Elemente im Dokument, Bilder (davon entpackt geschätzt: Breite × Höhe × 4 Byte), JS-Speicher nur wo bekannt (Chromium)
export function lastInfo({ knoten = 0, bilder = 0, bildPixel = 0, jsMb = 0 } = {}) {
  const teile = [`Knoten ${knoten}`, `Bilder ${bilder} (${Math.round((bildPixel * 4) / 1048576)} MB)`];
  if (jsMb) teile.push(`JS ${jsMb} MB`);
  return teile.join(' · ');
}

// Fehler-Ereignis → Meldung oder null (fremde Skripte, „Script error.“ und Erweiterungen zählen nicht)
export function fehlerEintrag(fehler, { quelle = '', herkunft = '' } = {}) {
  const meldung = String(fehler?.message ?? fehler ?? '').slice(0, 400);
  if (!meldung || /^Script error\.?$/i.test(meldung)) return null;
  const stapel = String(fehler?.stack || '').slice(0, 1500);
  if (quelle && herkunft && !quelle.startsWith(herkunft)) return null;
  if (/(chrome|moz|safari|webkit)-extension:\/\//.test(quelle + stapel)) return null;
  const ort = herkunft ? (q) => q.split(herkunft).join('') : (q) => q;
  return { art: 'fehler', meldung, quelle: ort(quelle).slice(0, 200), stapel: ort(stapel).slice(0, 1500) };
}

// gleiche Fehler in einer Sitzung nur einmal (danach nur zählen)
export function fehlerSchluessel(e) { return `${e.art}|${e.meldung}|${(e.stapel || '').split('\n')[1] || e.quelle}`; }

// Puffer: neue Meldung rein; gleiche zusammenzählen, höchstens PUFFER_MAX (älteste fliegen raus)
export function pufferRein(puffer, e) {
  const s = fehlerSchluessel(e);
  const gleich = puffer.find((p) => fehlerSchluessel(p) === s && p.version === e.version);
  if (gleich) { gleich.anzahl = (gleich.anzahl || 1) + (e.anzahl || 1); return puffer; }
  puffer.push({ ...e, anzahl: e.anzahl || 1 });
  while (puffer.length > PUFFER_MAX) puffer.shift();
  return puffer;
}

// Meldung → Parameter der RPC idlechurch_fehler_melden
export function rpcDaten(e) {
  return {
    p_art: e.art, p_version: e.version || '', p_geraet: e.geraet || '', p_ansicht: e.ansicht || '',
    p_verlauf: e.verlauf || '', p_meldung: e.meldung || '', p_quelle: e.quelle || '', p_stapel: e.stapel || '',
    p_laufzeit_sek: e.laufzeit_sek || 0, p_anzahl: e.anzahl || 1,
  };
}

// Takt kam (sichtbar, ohne Pause dazwischen) viel zu spät → Hänger in ms, sonst 0
export function haengerMs(soll, ist) { const spaet = ist - soll; return spaet >= HAENGER_MS ? spaet : 0; }
