// Balancing-Simulation: wie lange dauert es bis zu jedem Ministry?
// Spielt mit der echten Spiellogik zwei Spieler-Typen durch.
// Aufruf: npm run sim   (optional: eigene Werte als JSON-Liste, siehe unten)
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { zeitVergeht, einsammeln, bauen, stufenKaufen, automatisieren, kannAutomatisieren, ertrag, dauer, nachholen } from '../js/logik/spiel.js';
import { preis } from '../js/logik/formeln.js';

const P = JSON.parse(process.argv[2] || 'null');
if (P) MINISTRIES.forEach((m, i) => Object.assign(m, P[i]));

function session(z, sek, gebaut, t0) {
  for (let s = 0; s < sek; s += 0.5) {
    zeitVergeht(z, MINISTRIES, 0.5);
    for (const m of MINISTRIES) { einsammeln(z, m); if (z.lauf.ministries[m.id].stufe > 0 && !(m.id in gebaut)) gebaut[m.id] = t0 + s; }
    for (let r = 0; r < 50; r++) {
      let best = null;
      for (const m of MINISTRIES) {
        if (kannAutomatisieren(z, m)) automatisieren(z, m);
        const l = z.lauf.ministries[m.id];
        const ps = (st) => ertrag(z, m, st) / dauer(z, m);
        if (l.stufe === 0) { const c = m.freischaltKosten, w = c / ps(1); if (!best || w < best.w) best = { w, c, f: () => bauen(z, m) }; continue; }
        const c = preis(m, l.stufe, 1), w = c / (ps(l.stufe + 1) - ps(l.stufe));
        if (!best || w < best.w) best = { w, c, f: () => stufenKaufen(z, m, 1) };
      }
      if (best && best.c <= z.lauf.spenden) best.f(); else break;
    }
  }
}
function sim(sessions) { // sessions: [[startSek, dauerSek], ...] pro Tag, wiederholt
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  const gebaut = {}; let t = 0;
  for (let tag = 0; tag < 30; tag++) for (const [start, len] of sessions) {
    const ziel = tag * 86400 + start;
    if (ziel > t) { nachholen(z, MINISTRIES, 0 + 1, 1 + (ziel - t) * 1000); t = ziel; }
    session(z, len, gebaut, t); t += len;
    for (const m of MINISTRIES) if (z.lauf.ministries[m.id].stufe > 0 && !(m.id in gebaut)) gebaut[m.id] = t;
    if (z.lauf.ministries.lobpreis.stufe > 0) return gebaut;
  }
  return gebaut;
}
const viel = Array.from({ length: 16 }, (_, h) => [(7 + h) * 3600, 600]);
const wenig = [[8 * 3600, 300], [13 * 3600, 300], [20 * 3600, 300]];
const zeit = (s) => s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} Tage`;
// Zeit ab dem ersten Start (Tag 1, 7 Uhr bzw. 8 Uhr)
for (const [name, plan] of [['viel', viel], ['wenig', wenig]]) {
  const g = sim(plan); const start = plan[0][0];
  console.log(name.padEnd(6), MINISTRIES.map((m) => `${m.id}: ${m.id in g ? zeit(g[m.id] - start) : '–'}`).join(' | '));
}
