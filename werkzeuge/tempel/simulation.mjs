// Test-Spieler für „Salomos Tempel“: legt jeden Stein an die beste Stelle, mit Denkzeit und Fehlern. Zeigt Dauer, Reihen, Punkte.
// Aufruf: node werkzeuge/tempel/simulation.mjs [Runden=60]
import { TEMPEL as T } from '../../js/inhalte/tempel.js';
import { laufStarten, laufSchritt, schieben, drehen, absetzen } from '../../js/logik/tempel.js';
import { ziel } from './spieler.mjs';

const RUNDEN = +process.argv[2] || 60;
const SPIELER = { // denk = Sekunden bis zum ersten Zug, zug = Sekunden je Wischen/Tippen, fehler = Anteil schlecht gelegter Steine
  Anfänger: { denk: 1.3, zug: 0.35, fehler: 0.25 },
  Normal: { denk: 0.8, zug: 0.22, fehler: 0.1 },
  Profi: { denk: 0.4, zug: 0.12, fehler: 0.02 },
};
for (const [name, p] of Object.entries(SPIELER)) {
  const erg = [];
  for (let i = 0; i < RUNDEN; i++) {
    const l = laufStarten(1000 + i); let zeit = 0, nr = 0, plan = null, warte = 0;
    while (!l.vorbei && zeit < 3600) {
      laufSchritt(l, 0.02); zeit += 0.02;
      if (!l.stein || l.vorbei) continue;
      if (l.stein.nr !== nr) { nr = l.stein.nr; plan = ziel(l, Math.random() < p.fehler); warte = p.denk; }
      if ((warte -= 0.02) > 0 || !plan) continue;
      warte = p.zug;
      if (plan.d > 0) { drehen(l); plan.d--; }
      else if (l.stein.x !== plan.x) { if (!schieben(l, plan.x - l.stein.x)) { absetzen(l); } }
      else absetzen(l);
    }
    erg.push({ zeit, reihen: l.reihen, punkte: l.punkte });
  }
  const m = (k, q = 0.5) => erg.map((e) => e[k]).sort((a, b) => a - b)[Math.floor(erg.length * q)];
  console.log(name.padEnd(9), 'Dauer', (m('zeit') / 60).toFixed(1), 'min (Spitze', (m('zeit', 0.95) / 60).toFixed(1) + ')', ' Reihen', m('reihen'), '/', m('reihen', 0.95),
    ' Punkte', m('punkte'), '/', m('punkte', 0.95), ' Tempel fertig', Math.round(erg.filter((e) => e.reihen >= T.reihenProTeil * T.teile.length).length / erg.length * 100) + ' %');
}
