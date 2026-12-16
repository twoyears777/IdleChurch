// Balancing-Simulation Event-Lauf (ab 0.24.1, Wunsch Lukas: Event-Ministries über die 24 Tage nach und nach freischalten).
// Spielt den Event-Lauf mit der echten Spiellogik (ohne Schlitten, Quests, Kalender = vorsichtig gerechnet).
// Aufruf: node werkzeuge/event-simulation.mjs [Kostenfaktoren als JSON-Liste, sonst aus der Event-Datei]
// ab 0.50.0: anderes Event per Umgebung, z. B. EVENT=rave-2026 node werkzeuge/event-simulation.mjs (Tage aus start/ende)
import './live-schalter.mjs'; // ab 1.5.2: zuerst – Schalter wie auf dem Server
import { TEXTE } from '../js/inhalte/texte.js';
import { eventFuer } from '../js/inhalte/events/index.js';
import { eventMinistries, neuerEventStand, eventQuestsSichern, eventQuestTruheOeffnen, schlittenEinsammeln } from '../js/logik/eventlauf.js';
import { questZaehlen, questPruefen } from '../js/logik/quests.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { zeitVergeht, einsammeln, bauen, stufenKaufen, automatisieren, kannAutomatisieren, ertrag, dauer, nachholen } from '../js/logik/spiel.js';
import { preis } from '../js/logik/formeln.js';

// ab 0.60.0: fester Zufall (Startwert 1), damit zwei Läufe dasselbe Ergebnis geben (Bonus-Karten in stufenKaufen …)
Math.random = ((seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(1);

const E = eventFuer(process.env.EVENT || 'weihnachten-2026');
const TAGE = Math.max(1, Math.round((Date.parse(E.ende) - Date.parse(E.start)) / 86400000));
const KOSTEN = JSON.parse(process.argv[2] || 'null'); // feste Baupreise je Platz in Sternen (sonst aus der Event-Datei)
const EM = eventMinistries(KOSTEN ? { ...E, bauenKosten: KOSTEN } : E, TEXTE.events[E.id].ministries);

// ab 0.50.0 (Rave Night zu schnell, Lukas): MIT=1 rechnet Quests und Van/Schlitten mit (Spieler holt sie sofort ab)
const MIT = process.env.MIT === '1';
function session(z, A, sek, gebaut, t0) {
  for (let s = 0; s < sek; s += 1) {
    zeitVergeht(z, A, 1);
    for (const m of A) einsammeln(z, m);
    if (MIT) {
      if (schlittenEinsammeln(z, E, EM, (t0 + s) * 1000 + 1)) questZaehlen(z, 'schlitten');
      questPruefen(z);
      for (let i = 0; i < 3; i++) eventQuestTruheOeffnen(z, E, EM, i);
    }
    for (let r = 0; r < 50; r++) {
      let best = null;
      for (const m of A) {
        if (kannAutomatisieren(z, m)) { automatisieren(z, m); gebaut['auto' + m.nr] ??= t0 + s; }
        const l = z.lauf.ministries[m.id];
        const ps = (st) => ertrag(z, m, st) / dauer(z, m);
        // Spieler kauft das Lohnendste von dem, was er sich gerade leisten kann (bauen oder +1 Stufe)
        if (l.stufe === 0) { const c = m.freischaltKosten, w = c / ps(1); if (c <= z.lauf.spenden && (!best || w < best.w)) best = { w, c, f: () => bauen(z, m) }; continue; }
        const c = preis(m, l.stufe, 1), w = c / (ps(l.stufe + 1) - ps(l.stufe));
        if (c <= z.lauf.spenden && (!best || w < best.w)) best = { w, c, f: () => { const r = stufenKaufen(z, m, 1); if (MIT && r.gekauft) questZaehlen(z, 'stufen', r.gekauft); } };
      }
      if (best) best.f(); else break;
    }
    for (const m of A) if (z.lauf.ministries[m.id].stufe > 0) gebaut['P' + m.nr] ??= t0 + s;
  }
}
export function sim(plan, em = EM, bisPlatz = 0) {
  const z = neuerEventStand(E, em, 0);
  if (MIT) eventQuestsSichern(z, E, em);
  const A = aktiveMinistries(z, em);
  const gebaut = {}; let t = 0;
  for (let tag = 0; tag < TAGE; tag++) for (const [start, len] of plan) {
    const ziel = tag * 86400 + start;
    if (ziel > t) { nachholen(z, A, 1, 1 + (ziel - t) * 1000); t = ziel; }
    session(z, A, len, gebaut, t); t += len;
    if (bisPlatz && gebaut['P' + bisPlatz] !== undefined) return gebaut;
  }
  return gebaut;
}
const viel = Array.from({ length: 16 }, (_, h) => [(7 + h) * 3600, 600]);
const wenig = [[8 * 3600, 300], [13 * 3600, 300], [20 * 3600, 300]];
const tag = (s, start) => (s === undefined ? '–' : TAGE <= 3 ? `${((s - start) / 3600).toFixed(1)} h` : `Tag ${((s - start) / 86400 + 1).toFixed(1)}`);
export const PLAN = { viel, wenig };
if (process.argv[1]?.endsWith('event-simulation.mjs')) for (const [name, plan] of [['viel', viel], ['wenig', wenig]]) {
  const g = sim(plan);
  console.log(name.padEnd(6), EM.map((_, i) => i + 1).map((n) => `P${n}: ${tag(g['P' + n], plan[0][0])}`).join(' | '));
}
