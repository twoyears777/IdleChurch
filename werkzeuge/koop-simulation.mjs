// Koop-Simulation (ab 0.88.0): wie lange zwei Spieler bis zum Sieg (Platz 7 auf Stufe 10) brauchen.
// Gierig: alle `schritt` Sekunden das Ministry kaufen/bauen, das die Spenden pro Sekunde je Spende am meisten hebt.
// Aufruf: npm run sim:koop  (ohne Charaktere; CHAR=<id>:<level>,… für mitgebrachte Charaktere)
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { KOOP } from '../js/inhalte/koop.js';
import { partiePruefen, koopMinistries, koopZustand, koopFaktoren, koopRate, koopGewonnen } from '../js/logik/koop.js';
import { preis } from '../js/logik/formeln.js';

const plaetze = MINISTRIES.filter((m) => m.start !== false).slice(0, 7).map((m) => m.id);
const charaktere = (process.env.CHAR || '').split(',').filter(Boolean).map((t) => { const [id, l] = t.split(':'); return { id, level: Number(l) || 1 }; });
const roh = { id: 1, status: 'laufend', ich: 'a', partner: 'B', plaetze, stufen: [1, 0, 0, 0, 0, 0, 0], charaktereIch: charaktere, charakterePartner: [], bauIch: [], bauPartner: [], spenden: 0, rate: 0 };
const p = partiePruefen(roh);
const ms = koopMinistries(p);
const f = koopFaktoren(koopZustand(p), ms);
const stufen = [...p.stufen];
let spenden = 0, t = 0;
const schritt = Number(process.env.SCHRITT) || 30; // so oft schaut ein Spieler rein (Sekunden)
const meilensteine = [];
while (!koopGewonnen(stufen) && t < 3600 * 24 * 60) {
  spenden += koopRate(stufen, f) * schritt; t += schritt;
  for (;;) {
    const rate = koopRate(stufen, f);
    let best = null;
    ms.forEach((m, i) => {
      const kosten = stufen[i] > 0 ? preis(m, stufen[i], 1) : m.freischaltKosten;
      const neu = [...stufen]; neu[i] = stufen[i] > 0 ? stufen[i] + 1 : 1;
      const wert = (koopRate(neu, f) - rate) / kosten + (i === KOOP.zielPlatz - 1 && stufen[i] > 0 ? 1 : 0);
      if (kosten <= spenden && (!best || wert > best.wert)) best = { i, kosten, wert };
    });
    // sparen fürs nächste Gebäude, wenn es in ≤ 5 min erreichbar ist
    const naechstes = stufen.findIndex((s) => s === 0);
    if (naechstes >= 0 && best && best.i !== naechstes && ms[naechstes].freischaltKosten <= spenden + rate * 300 && ms[naechstes].freischaltKosten > spenden) break;
    if (!best) break;
    spenden -= best.kosten;
    if (stufen[best.i] === 0) meilensteine.push(`Platz ${best.i + 1} gebaut nach ${(t / 3600).toFixed(2)} h`);
    stufen[best.i] += 1;
  }
}
for (const z of meilensteine) console.log(z);
console.log(koopGewonnen(stufen) ? `Sieg nach ${(t / 3600).toFixed(2)} h (Stufen ${stufen.join('/')})` : 'kein Sieg in 60 Tagen');
