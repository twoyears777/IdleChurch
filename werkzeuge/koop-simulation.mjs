// Koop-Simulation (ab 0.88.0, ab 0.96.0 mit Karte 2): wie lange zwei Spieler bis zum Sieg (Platz 7 auf Stufe 10) brauchen.
// Gierig: alle `schritt` Sekunden das Ministry kaufen/bauen, das die Spenden pro Sekunde je Spende am meisten hebt.
// Aufruf: npm run sim:koop                 Übersicht Karte 2 (Spielertypen, siehe TYPEN)
//         KARTE=1 npm run sim:koop         alte Karte
//         CHAR=<id>:<level>,… SCHRITT=<s> npm run sim:koop   ein Lauf mit diesen Charakteren, Meilensteine
import './live-schalter.mjs'; // ab 1.5.2: zuerst – Schalter wie auf dem Server
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { KOOP } from '../js/inhalte/koop.js';
import { partiePruefen, koopMinistries, koopZustand, koopFaktoren, koopRate, koopGewonnen, koopPlaetzeZiehen } from '../js/logik/koop.js';
import { preis } from '../js/logik/formeln.js';

const KARTE = Number(process.env.KARTE) || KOOP.karteNeu;

export function lauf(charaktere, schritt, karte = KARTE) {
  const plaetze = karte === 2 ? koopPlaetzeZiehen(Math.random, 2) : MINISTRIES.filter((m) => m.start !== false).slice(0, 7).map((m) => m.id);
  const roh = { id: 1, status: 'laufend', karte, ich: 'a', partner: 'B', plaetze, stufen: [1, 0, 0, 0, 0, 0, 0], charaktereIch: charaktere.slice(0, 2), charakterePartner: charaktere.slice(2, 4), bauIch: [], bauPartner: [], spenden: 0, rate: 0 };
  const p = partiePruefen(roh);
  const ms = koopMinistries(p);
  const f = koopFaktoren(koopZustand(p), ms);
  const stufen = [...p.stufen];
  let spenden = 0, t = 0;
  const bau = [];
  const z = KOOP.zielPlatz - 1;
  while (!koopGewonnen(stufen) && t < 3600 * 24 * 60) {
    spenden += koopRate(stufen, f) * schritt; t += schritt;
    for (;;) {
      // Kluger Spieler (ab 0.96.0): nimmt den Kauf mit der kleinsten Zeit „sparen + zurückverdienen“; steht das
      // Ziel-Gebäude, nur noch Käufe, die sich bis zum Sieg zurückverdienen
      const rate = koopRate(stufen, f);
      const restZiel = stufen[z] > 0 ? Math.max(0, preis(ms[z], stufen[z], KOOP.zielStufe - stufen[z]) - spenden) / rate : Infinity;
      let best = null;
      ms.forEach((m, i) => {
        const kosten = stufen[i] > 0 ? preis(m, stufen[i], 1) : m.freischaltKosten;
        const neu = [...stufen]; neu[i] = stufen[i] > 0 ? stufen[i] + 1 : 1;
        const plus = koopRate(neu, f) - rate;
        const zurueck = kosten / plus;
        if (i !== z && stufen[z] > 0 && zurueck > restZiel) return;
        const wert = i === z && stufen[z] > 0 ? -1 : Math.max(0, kosten - spenden) / rate + zurueck;
        if (!best || wert < best.wert) best = { i, kosten, wert };
      });
      if (!best || best.kosten > spenden) break; // sparen
      spenden -= best.kosten;
      if (stufen[best.i] === 0) bau.push(t);
      stufen[best.i] += 1;
    }
  }
  return { sieg: koopGewonnen(stufen) ? t : null, bau, stufen };
}

const h = (s) => (s == null ? '–' : `${Math.floor(s / 3600)}:${String(Math.round((s % 3600) / 60)).padStart(2, '0')} h`);

// Charaktere, die auf Karte 2 wirken (keine Ministry-Charaktere), stärkste zuerst (gemessen an den Faktoren auf Level 10)
function allgemeine() {
  const sum = (ch) => { const p = partiePruefen({ id: 1, status: 'laufend', karte: KARTE, ich: 'a', partner: 'B', plaetze: koopPlaetzeZiehen(Math.random, 2), stufen: [1, 0, 0, 0, 0, 0, 0], charaktereIch: ch, charakterePartner: [], spenden: 0, rate: 0 }); return koopFaktoren(koopZustand(p), koopMinistries(p)).reduce((a, b) => a + b, 0); };
  const basis = sum([]);
  return ALLE_CHARAKTERE.filter((c) => !c.ministry).map((c) => ({ id: c.id, x: sum([{ id: c.id, level: 10 }]) / basis })).sort((a, b) => b.x - a.x);
}

if (process.env.CHAR !== undefined || process.env.SCHRITT) {
  const ch = (process.env.CHAR || '').split(',').filter(Boolean).map((t) => { const [id, l] = t.split(':'); return { id, level: Number(l) || 1 }; });
  const r = lauf(ch, Number(process.env.SCHRITT) || 30);
  r.bau.forEach((t, i) => console.log(`Platz ${i + 2} gebaut nach ${h(t)}`));
  console.log(r.sieg ? `Sieg nach ${h(r.sieg)} (Stufen ${r.stufen.join('/')})` : 'kein Sieg in 60 Tagen');
} else {
  const stark = allgemeine();
  console.log(`Karte ${KARTE}. Wirkung allgemeiner Charaktere (Lv. 10, Faktor auf Spenden): ${stark.slice(0, 8).map((c) => `${c.id} ×${c.x.toFixed(2)}`).join(', ')}`);
  const top = (n, l) => stark.slice(0, n).map((c) => ({ id: c.id, level: l }));
  // Spielertypen (Vorschlag Claude, „Mischung aus beidem“ = Lukas 12.12.2026): Schritt = so oft kauft einer von beiden
  const TYPEN = [
    ['Extrem: Dauertippen (5 s), 4 stärkste Charaktere Lv. 10 (Ziel ≈ 4 h)', top(4, 10), 5],
    ['Extrem: Dauertippen (5 s), 4 stärkste Charaktere Lv. 30', top(4, 30), 5],
    ['Extrem: Dauertippen (5 s), 4 stärkste Charaktere Lv. 1', top(4, 1), 5],
    ['Extrem: Dauertippen (5 s), ohne Charaktere', [], 5],
    ['Aktiv: alle 5 min, 4 stärkste Charaktere Lv. 10', top(4, 10), 300],
    ['Gelegentlich: alle 30 min, 4 stärkste Charaktere Lv. 10', top(4, 10), 1800],
  ];
  for (const [name, ch, s] of TYPEN) {
    const r = lauf(ch, s);
    console.log(`${name}: Sieg ${h(r.sieg)} | gebaut ${r.bau.map(h).join(', ')}`);
  }
}
