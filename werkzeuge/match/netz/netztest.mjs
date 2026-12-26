// Runden mit künstlichem Netz in virtueller Zeit. Aufruf: node netztest.mjs <profil> <runden> [bilderJeSek] [gemischt]
globalThis.AUTO = process.env.AUTO === '1'; import { Raum } from './raum.mjs'; import { Gast } from './gast.mjs'; import { bot, NAMEN, TICK } from './kern.mjs';
const PROFIL = { wlan: [15, 4, .001], lte: [30, 20, .005], schlecht: [75, 45, .02], mies: [150, 90, .05] }; // einfacher Weg ms, Schwankung ms, Verlust
const [, , profil = 'lte', runden = '20', fps = '60', misch] = process.argv; const wer = {}; let rnd = +process.env.SAAT * 7919 + 5; const zf = () => { rnd = Math.imul(rnd ^ (rnd >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((rnd ^ (rnd >>> 13)) >>> 0) / 4294967296; };
class Leitung { constructor(p, an) { [this.weg, this.jit, this.verlust] = PROFIL[p]; this.an = an; this.zuletzt = 0; this.q = []; } // wie TCP: Reihenfolge bleibt, ein Verlust hält alles dahinter auf
  rein(m, j) { let d = j + this.weg + zf() * this.jit; if (zf() < this.verlust) d += 200 + this.weg * 2; d = Math.max(d, this.zuletzt); this.zuletzt = d; this.q.push([d, m]); }
  takt(j) { while (this.q.length && this.q[0][0] <= j) this.an(this.q.shift()[1], j); } }
const S = { korr: [], sprung: 0, vorrat: [], bytes: [], dauer: [], siege: {}, zuSpaet: 0, ein: 0, sek: 0, luecke: [], phantom: 0, treffer: 0, top: {} };
for (let n = 0; n < +runden; n++) {
  const raum = new Raum(n * 104729 + (+process.env.SAAT) * 999983, 0), arten = Array.from({ length: 8 }, (_, i) => NAMEN[((i >> 1) + (i & 1) * 2 + (n >> 1)) % 4]); let jetzt = 0; const gaeste = [];
  for (let i = 0; i < 8; i++) { const pr = misch ? ((i + n) % 2 ? process.env.A : process.env.B) : profil, gruppe = (i + n) % 2 ? 'A' : 'B'; let s; const g = new Gast(i, arten, (b) => hoch.rein(b, jetzt)); const runter = new Leitung(pr, (m, j) => { if (typeof m !== 'string') g.bild(m, j); }), hoch = new Leitung(pr, (m, j) => raum.nachricht(s, m, j));
    s = raum.rein({ v: 1, schluessel: ('spieler' + i).padEnd(20, 'x'), name: 'S' + i, art: arten[i] }, { senden: (m) => runter.rein(m, jetzt), zu() {} }, 0); gaeste.push({ g, hoch, runter, pr: misch ? gruppe : pr, naechstes: i * 3.1 }); }
  raum.los(0); let t = 0, fertig = null;
  for (; ; jetzt++) {
    if (jetzt % 33 === 0 && raum.zustand === 'laeuft') { const Z = raum.z, vor = Z.p.map((p) => p.hp); raum.takt(jetzt); if (Z.ende || raum.zustand !== 'laeuft') { fertig = Z; break; }
      raum.z.p.forEach((p, i) => { if (p.hp < vor[i] - 8 && !p.platz) { S.treffer++; const w = gaeste[i].g.weg.get(raum.z.t); if (w && Math.hypot(w[0] - p.x, w[1] - p.y) > 0.3) S.phantom++; } }); }
    for (const x of gaeste) { x.hoch.takt(jetzt); x.runter.takt(jetzt); if (jetzt >= x.naechstes) { x.naechstes += 1000 / +fps; x.g.schritt(1000 / +fps, (z, i) => bot(z, i, 0.6), jetzt); } }
  }
  S.dauer.push(jetzt / 1000); S.zuSpaet += raum.zaehl.zuSpaet; const sieger = fertig.p.findIndex((p) => p.platz === 1); S.siege[gaeste[sieger].pr] = (S.siege[gaeste[sieger].pr] || 0) + 1; fertig.p.forEach((p, i) => { if (p.platz <= 4) S.top[gaeste[i].pr] = (S.top[gaeste[i].pr] || 0) + 1; });
  for (const { g } of gaeste) { S.korr.push(...g.stat.korrektur); S.sprung += g.stat.sprung; S.vorrat.push(...g.stat.vorrat); S.bytes.push(g.stat.bytes / (jetzt / 1000)); S.ein += g.tick; S.luecke.push(...g.stat.luecke); S.sek += jetzt / 1000; }
}
const q = (a, p) => { const b = Float64Array.from(a).sort(); return +(b[Math.min(b.length - 1, Math.floor(b.length * p))] || 0).toFixed(3); };
console.log((misch ? 'gemischt' : profil).padEnd(9), fps + ' Bilder/s', JSON.stringify({ dauer: q(S.dauer, .5), 'Korrektur >0,05': (S.korr.filter((d) => d > .05).length / S.korr.length * 100).toFixed(1) + '%', 'Korrektur 99%': q(S.korr, .99), max: q(S.korr, 1), 'Sprünge/min': +(S.sprung / S.sek * 60).toFixed(2), 'zu spät': (S.zuSpaet / S.ein * 100).toFixed(1) + '%', vorratMitte: q(S.vorrat, .5), 'KB/s runter': +(q(S.bytes, .5) / 1024).toFixed(2), 'Bildlücke 99% ms': q(S.luecke, .99), 'Treffer an falscher Stelle': (S.phantom / S.treffer * 100).toFixed(1) + '%', siege: S.siege, top4: S.top }));
