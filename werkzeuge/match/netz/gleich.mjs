// Läuft in jeder JavaScript-Maschine: 60 Runden, Prüfsumme über alle Endstände + Regeln, die immer gelten müssen
import { neu, schritt, bot, summe, NAMEN, TICK, kraftMax, FELD, FELSEN, W } from './kern.mjs';
const RUNDEN = 60; let alles = '', dauer = [], platz = Array.from({ length: 8 }, () => 0), art = {}, fehler = [], ko0 = 0;
let sinus = 0; for (let i = 0; i < 20000; i++) { const x = i * 0.731; sinus = (sinus * 31 + Math.sin(x) * Math.exp(x % 5) + Math.pow(1.0001, x) + Math.hypot(x, 1.3) + Math.atan2(x, 3.7)) % 1e6; }
const t0 = Date.now(); let ticks = 0;
for (let s = 1; s <= RUNDEN; s++) {
  const arten = Array.from({ length: 8 }, (_, i) => NAMEN[(i + s) % 4]), z = neu(s * 7919, arten);
  while (!z.ende && z.t < 200 * TICK) {
    schritt(z, z.p.map((_, i) => bot(z, i, 0.5))); ticks++;
    for (const p of z.p) {
      if (!Number.isFinite(p.x + p.y + p.hp)) fehler.push('NaN');
      if (p.x < 0.4 || p.y < 0.4 || p.x > FELD - 0.4 || p.y > FELD - 0.4) fehler.push('raus');
      if (p.hp > kraftMax(p) + 1e-6 || p.schuss < 0 || p.schuss > 3) fehler.push('werte');
      if (FELSEN.some(([x, y, r]) => (p.x - x) ** 2 + (p.y - y) ** 2 < (r + W.koerper - 0.02) ** 2)) fehler.push('im Fels');
    }
  }
  if (!z.ende) fehler.push('kein Ende');
  if ([...z.p.map((p) => p.platz)].sort().join('') !== '12345678') fehler.push('Plätze ' + z.p.map((p) => p.platz).join(''));
  const sieger = z.p.findIndex((p) => p.platz === 1); platz[sieger]++; art[z.p[sieger].art] = (art[z.p[sieger].art] || 0) + 1; dauer.push(z.t / TICK); alles += summe(z);
}
dauer.sort((a, b) => a - b); let h = 5381; for (const c of alles) h = (Math.imul(h, 33) + c.charCodeAt(0)) | 0;
console.log(JSON.stringify({ gleich: (h >>> 0).toString(16), sinusProbe: sinus, median: dauer[RUNDEN / 2], max: dauer[RUNDEN - 1], siegeJePlatznummer: platz, siegeJeFigur: art, fehler: [...new Set(fehler)], anzahlFehler: fehler.length, usJeTick: Math.round((Date.now() - t0) * 1000 / ticks) }));
