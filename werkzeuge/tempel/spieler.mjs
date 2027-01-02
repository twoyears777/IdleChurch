// Test-Spieler: sucht für den aktuellen Stein die beste Stelle → { d = Drehungen, x = Spalte }. Für simulation.mjs und ansehen.mjs
import { TEMPEL as T } from '../../js/inhalte/tempel.js';
import { gedreht, passt } from '../../js/logik/tempel.js';

function wert(feld) {
  let loecher = 0, summe = 0, rau = 0, vor = null, voll = 0;
  for (const r of feld) if (r.every(Boolean)) voll++;
  for (let x = 0; x < T.spalten; x++) {
    let h = 0;
    for (let y = 0; y < T.reihen; y++) { if (feld[y][x]) { if (!h) h = T.reihen - y; } else if (h) loecher++; }
    summe += h; if (vor !== null) rau += Math.abs(h - vor); vor = h;
  }
  return voll * 8 - loecher * 7 - summe * 0.5 - rau * 1.8;
}
export function ziel(lauf, zufaellig = false) {
  const s = lauf.stein, alle = []; let z = s.zellen;
  for (let d = 0; d < 4; d++) {
    for (let x = -2; x < T.spalten; x++) {
      if (!passt(lauf, z, x, 0)) continue;
      let y = 0; while (passt(lauf, z, x, y + 1)) y++;
      const feld = lauf.feld.map((r) => [...r]); for (const [a, b] of z) feld[y + b][x + a] = 1;
      alle.push({ d, x, w: wert(feld) });
    }
    z = gedreht(z);
  }
  alle.sort((a, b) => b.w - a.w);
  return alle[zufaellig ? Math.floor(Math.random() * Math.min(8, alle.length)) : 0];
}
