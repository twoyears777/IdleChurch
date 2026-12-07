// LOGIK: Login-Serie (ab 0.58.0, Wunsch Lukas). Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/loginserie.js.
// Spielstand dauerhaft.loginSerie = { tag, zuletzt }:
//  tag     = abgeholte Tage der laufenden Serie (0 … 7)
//  zuletzt = Kalendertag des letzten Abholens als 'JJJJ-MM-TT' (Gerätezeit), '' = noch nie
// Bleibt beim Prestige erhalten (steht in dauerhaft).
import { LOGIN_SERIE } from '../inhalte/loginserie.js';
import { belohnungAuszahlen } from './pass.js';

const TAG_MS = 24 * 3600 * 1000;

// Kalendertag in Gerätezeit, z. B. '2026-12-07'
export function tagSchluessel(jetzt) {
  const d = new Date(jetzt);
  const zwei = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}

// Ganze Kalendertage von a bis b (beide 'JJJJ-MM-TT'); unabhängig von Sommer-/Winterzeit
function tageZwischen(a, b) {
  const utc = (s) => { const [j, m, t] = s.split('-').map(Number); return Date.UTC(j, m - 1, t); };
  return Math.round((utc(b) - utc(a)) / TAG_MS);
}

// Stand für heute. Rückgabe: { bereit, heute, abgeholt }
//  bereit   = heute kann ein Tag abgeholt werden
//  heute    = Nummer (0 … 6) des Tages, der heute dran ist bzw. heute schon abgeholt wurde
//  abgeholt = so viele Felder der Serie sind (inklusive heute) schon abgeholt
// Steht die Uhr des Geräts vor dem letzten Abholen (zurückgestellt), gibt es nichts, bis der Tag wieder erreicht ist (Annahme Claude).
export function loginSerieStand(zustand, jetzt, werte = LOGIN_SERIE) {
  const n = werte.tage.length;
  const s = zustand.dauerhaft.loginSerie || { tag: 0, zuletzt: '' };
  if (!s.zuletzt) return { bereit: true, heute: 0, abgeholt: 0 };
  const abstand = tageZwischen(s.zuletzt, tagSchluessel(jetzt));
  if (abstand <= 0) return { bereit: false, heute: Math.max(0, s.tag - 1), abgeholt: s.tag };
  if (abstand === 1 && s.tag < n) return { bereit: true, heute: s.tag, abgeholt: s.tag };
  return { bereit: true, heute: 0, abgeholt: 0 }; // Tag verpasst oder Serie geschafft → von vorn
}

export function loginSerieBereit(zustand, jetzt) {
  return loginSerieStand(zustand, jetzt).bereit;
}

// Heutigen Tag abholen. Rückgabe: { tag, karten, segen, spenden, truhe, tempo, arten } oder null (heute schon abgeholt)
export function loginSerieAbholen(zustand, jetzt, zufall = Math.random, werte = LOGIN_SERIE) {
  const st = loginSerieStand(zustand, jetzt, werte);
  if (!st.bereit) return null;
  zustand.dauerhaft.loginSerie = { tag: st.heute + 1, zuletzt: tagSchluessel(jetzt) };
  const r = { tag: st.heute, karten: [], segen: 0, spenden: 0, truhe: null, tempo: null, arten: [] };
  for (const b of werte.tage[st.heute]) {
    const e = belohnungAuszahlen(zustand, b, jetzt, zufall);
    r.arten.push(e.art);
    r.karten.push(...e.karten);
    r.segen += e.segen;
    r.spenden += e.spenden;
    r.truhe = r.truhe || e.truhe;
    r.tempo = r.tempo || e.tempo;
  }
  return r;
}

// Spielstand prüfen (aus speicher.js → ergaenzen): alte Stände ohne Serie bekommen eine leere, kaputte Werte werden repariert.
export function loginSerieErgaenzen(dauerhaft, werte = LOGIN_SERIE) {
  const s = dauerhaft.loginSerie;
  const tag = Number.isInteger(s?.tag) ? Math.min(Math.max(s.tag, 0), werte.tage.length) : 0;
  const zuletzt = typeof s?.zuletzt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.zuletzt) ? s.zuletzt : '';
  dauerhaft.loginSerie = { tag: zuletzt ? tag : 0, zuletzt };
}
