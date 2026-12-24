// LOGIK: Minispiel „Dem Stern nach“ (ab 1.24.0). Werte: js/inhalte/sternritt.js. Ansicht: js/ansicht/karten/sternritt.js.
// Die Karawane läuft von selbst, der vordere Weise springt, die anderen gehen genau seine Spur nach (spurHoehe).
// Ein Lauf ist ein einfaches Objekt (nicht gespeichert). Jede Etappe hat eine feste Saat: immer dieselbe Strecke, man kann sie lernen.
// Kein HTML, keine Texte, keine Farben.
import { STERNRITT } from '../inhalte/sternritt.js';

const R = STERNRITT;
const SCHWERE = 8 * R.sprung.hoehe / R.sprung.sek ** 2;
const ABSPRUNG = SCHWERE * R.sprung.sek / 2;
const SCHRITT = 1 / 120; // feste Rechenschritte: gleiches Verhalten bei 60 und 120 Hz
const SPUR_LAENGE = 4;   // so weit zurück wird die Spur gemerkt (Schritte)

export const etappe = (id) => R.etappen.find((e) => e.id === id) || null;
const mischen = (von, bis, t) => von + (bis - von) * Math.max(0, Math.min(1, t));
const tempoBei = (e, x) => mischen(...e.tempo, x / e.laenge);

// Zufallszahl 0..1 aus einer Saat (mulberry32)
function wuerfel(saat) {
  let s = saat >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Strecke bauen: Hindernisse, Sterne (genau auf der Flugbahn eines guten Sprungs) und die Sternschnuppe
export function streckeBauen(e) {
  const z = wuerfel(e.saat);
  const dinge = [];
  let nr = 1, gruppe = 0;
  const neu = (art, x, mehr) => dinge.push({ nr: nr++, art, x, y: 0, gruppe: 0, weg: false, ...mehr });
  const stern = (x, y) => neu('stern', x, { y: y + R.figurMitte, gruppe });
  const hindernis = (art, x) => neu(art, x, { ...R.hindernisse[art] });
  const waehlen = (liste) => liste[Math.floor(z() * liste.length)];
  // Sterne auf der Bahn eines Sprungs, dessen Mitte bei x liegt
  const bogen = (x, v, anzahl) => {
    gruppe++;
    for (let i = 0; i < anzahl; i++) {
      const t = R.sprung.sek * (0.5 + (anzahl > 1 ? (i / (anzahl - 1) - 0.5) * 0.62 : 0));
      stern(x + (t - R.sprung.sek / 2) * v, ABSPRUNG * t - SCHWERE * t * t / 2);
    }
  };
  // Doppelsprung: zweiter Hüpfer am höchsten Punkt des ersten
  const doppelbogen = (x, v) => {
    gruppe++;
    const t1 = R.sprung.sek / 2, v2 = ABSPRUNG * R.sprung.zweiter, oben = t1 + v2 / SCHWERE;
    for (const t of [oben - 0.24, oben - 0.12, oben, oben + 0.12, oben + 0.24]) {
      const u = t - t1;
      stern(x + (t - oben) * v, R.sprung.hoehe + v2 * u - SCHWERE * u * u / 2);
    }
  };
  const topf = Object.entries(e.gewichte).flatMap(([n, g]) => Array(g).fill(n));
  let x = R.vorlauf, vorher = '', geflogen = !e.flug;
  const ende = e.laenge - R.auslauf;
  while (x < ende) {
    const v = tempoBei(e, x), luft = v * R.sprung.sek;
    if (!geflogen && x >= e.laenge * e.flug) {
      geflogen = true;
      neu('schnuppe', x, { y: R.figurMitte });
      const strecke = v * R.flug.tempo * R.flug.sek;
      for (let g = 0; g < 4; g++) {
        gruppe++;
        for (let i = 0; i < 6; i++) {
          const s = (g + i / 6 + 0.12) / 4;
          stern(x + 1.6 + s * (strecke - 2.4), 1.75 + 0.8 * Math.sin(s * Math.PI * 3.5 - 0.6));
        }
      }
      x += strecke + v * 1.5; // Landen und Durchatmen
      continue;
    }
    let art = waehlen(topf);
    if (art === vorher && (art === 'reihe' || art === 'bogen')) art = 'einzel';
    vorher = art;
    if (art === 'reihe') { gruppe++; for (let i = 0; i < 4; i++) stern(x + i * 0.5, 0); x += 1.5; }
    else if (art === 'bogen') { bogen(x + luft / 2, v, 5); x += luft; }
    else if (art === 'hoch') { const m = x + luft * 0.9; hindernis('felsturm', m); doppelbogen(m, v); x = m + luft * 0.9; }
    else if (art === 'doppel') {
      const weit = luft + v * 0.42;
      for (let i = 0; i < 2; i++) { hindernis(waehlen(e.arten), x + luft / 2 + i * weit); bogen(x + luft / 2 + i * weit, v, 3); }
      x += luft + weit;
    } else { hindernis(waehlen(e.arten), x + luft / 2); bogen(x + luft / 2, v, z() < 0.5 ? 3 : 5); x += luft; }
    x += v * mischen(...e.abstand, x / e.laenge);
  }
  return dinge;
}

const alleSterne = {};
export function sterneAlle(id) {
  const e = etappe(id);
  if (!e) return 0;
  if (!alleSterne[id]) alleSterne[id] = streckeBauen(e).filter((d) => d.art === 'stern').length;
  return alleSterne[id];
}
// 1–3 Wertungssterne (0 = noch nicht geschafft)
export function wertung(id, sterne) {
  if (!Number.isFinite(sterne)) return 0;
  return R.wertung.filter((a) => sterne / Math.max(1, sterneAlle(id)) >= a - 1e-9).length;
}

export function rittStarten(id, fehlversuche = 0) {
  const e = etappe(id);
  if (!e) return null;
  const leben = R.leben + Math.min(R.trostLeben, Math.max(0, fehlversuche));
  return {
    id, laenge: e.laenge, x: 0, y: 0, vy: 0, amBoden: true, spruenge: 0, puffer: 0, halten: false,
    leben, lebenAlle: leben, schon: 0, bremse: 0, flug: 0, sterne: 0, alle: sterneAlle(id),
    dinge: streckeBauen(e), spur: [{ x: 0, y: 0 }], rest: 0, vorbei: false, geschafft: false,
  };
}

export const tempoJetzt = (lauf) => tempoBei(etappe(lauf.id), lauf.x)
  * (lauf.bremse > 0 ? R.bremse.faktor : 1) * (lauf.flug > 0 ? R.flug.tempo : 1);

function abspringen(lauf, ereignis) {
  const zweiter = !lauf.amBoden;
  lauf.vy = ABSPRUNG * (zweiter ? R.sprung.zweiter : 1);
  lauf.amBoden = false;
  lauf.spruenge = zweiter ? 2 : 1;
  lauf.puffer = 0;
  if (ereignis) ereignis.sprung = lauf.spruenge;
}

// Finger auf den Bildschirm: springen (auch ein zweites Mal in der Luft), im Flug steigen. Rückgabe: 1/2 = Sprung, 0 = nichts
export function tippen(lauf) {
  lauf.halten = true;
  if (lauf.vorbei || lauf.flug > 0) return 0;
  if (lauf.amBoden || lauf.spruenge < 2) { abspringen(lauf); return lauf.spruenge; }
  lauf.puffer = R.puffer;
  return 0;
}
export function loslassen(lauf) { lauf.halten = false; }

// Höhe der Spur bei x (die Kamele dahinter gehen dem ersten genau nach)
export function spurHoehe(lauf, x) {
  const s = lauf.spur;
  if (x <= s[0].x) return s[0].y;
  for (let i = s.length - 1; i > 0; i--) {
    if (x >= s[i - 1].x) {
      const a = s[i - 1], b = s[i];
      return b.x > a.x ? a.y + (b.y - a.y) * Math.min(1, (x - a.x) / (b.x - a.x)) : b.y;
    }
  }
  return s[0].y;
}

function teilSchritt(lauf, dt, ereignis) {
  lauf.x += tempoJetzt(lauf) * dt;
  lauf.schon = Math.max(0, lauf.schon - dt);
  lauf.bremse = Math.max(0, lauf.bremse - dt);
  lauf.puffer = Math.max(0, lauf.puffer - dt);
  const F = R.flug;
  if (lauf.flug > 0) {
    lauf.flug -= dt;
    lauf.vy = Math.max(-F.hoechstens, Math.min(F.hoechstens, lauf.vy + (lauf.halten || lauf.y < F.unten ? F.steigen : -F.fallen) * dt));
    lauf.y += lauf.vy * dt;
    if (lauf.y > F.oben) { lauf.y = F.oben; lauf.vy = Math.min(0, lauf.vy); }
    if (lauf.flug <= 0) { lauf.flug = 0; lauf.spruenge = 1; ereignis.flugEnde = true; }
  } else if (!lauf.amBoden) {
    lauf.vy -= SCHWERE * dt;
    lauf.y += lauf.vy * dt;
    if (lauf.y <= 0) {
      ereignis.gelandet = Math.max(ereignis.gelandet, -lauf.vy);
      Object.assign(lauf, { y: 0, vy: 0, amBoden: true, spruenge: 0 });
      if (lauf.puffer > 0) abspringen(lauf, ereignis);
    }
  }
  for (const d of lauf.dinge) {
    const dx = d.x - lauf.x;
    if (d.weg || dx > 1 || dx < -1) continue;
    if (d.art === 'stern' || d.art === 'schnuppe') {
      if (Math.abs(dx) > R.greifen.x || Math.abs(d.y - lauf.y - R.figurMitte) > R.greifen.y) continue;
      d.weg = true;
      if (d.art === 'schnuppe') { Object.assign(lauf, { flug: F.sek, vy: F.hoechstens, amBoden: false }); ereignis.flug = true; }
      else {
        lauf.sterne += 1;
        ereignis.sterne.push(d);
        if (!lauf.dinge.some((a) => a.gruppe === d.gruppe && a.art === 'stern' && !a.weg)) ereignis.ganz = d;
      }
    } else if (lauf.schon <= 0 && lauf.flug <= 0 && Math.abs(dx) < R.figurHalb + d.halb && lauf.y < d.hoehe) {
      d.weg = true;
      lauf.leben -= 1;
      lauf.schon = R.schonzeit;
      lauf.bremse = R.bremse.sek;
      ereignis.treffer = d;
      if (lauf.leben <= 0) { lauf.vorbei = true; return; }
    }
  }
  if (lauf.x >= lauf.laenge) { lauf.vorbei = true; lauf.geschafft = true; }
}

// Ein Bild weiter. Rückgabe: was passiert ist (für Töne und Effekte)
export function rittSchritt(lauf, dt) {
  const ereignis = { sterne: [], ganz: null, treffer: null, sprung: 0, gelandet: 0, flug: false, flugEnde: false };
  lauf.rest += dt;
  while (lauf.rest >= SCHRITT && !lauf.vorbei) { lauf.rest -= SCHRITT; teilSchritt(lauf, SCHRITT, ereignis); }
  lauf.spur.push({ x: lauf.x, y: lauf.y });
  while (lauf.spur.length > 2 && lauf.spur[1].x < lauf.x - SPUR_LAENGE) lauf.spur.shift();
  return ereignis;
}
