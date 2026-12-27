// Runden im Match-Multiplayer mit künstlichem Netz, in virtueller Zeit: echter Raum (js/logik/matchraum.js) und vier echte Handy-Seiten (js/logik/matchgast.js), gesteuert von Bots.
// Aufruf: node werkzeuge/match/netz/netztest.mjs [wlan|lte|schlecht|mies|a+b] [Runden] [Bilder je Sekunde]. a+b = je zwei Spieler, zeigt, ob das bessere Netz gewinnt.
import { MatchRaum } from '../../../js/logik/matchraum.js';
import { gastNeu } from '../../../js/logik/matchgast.js';
import { matchBot, sieht } from '../../../js/logik/match.js';
import { VERSION } from '../../../js/logik/matchpost.js';
import { MATCH } from '../../../js/inhalte/match.js';
const PROFIL = { ideal: [1, 0, 0], wlan: [15, 5, .002], lte: [35, 25, .006], schlecht: [75, 45, .02], mies: [150, 90, .05] }; // einfacher Weg ms, Schwankung ms, Verlust
const [, , profil = 'lte', runden = '20', fps = '60'] = process.argv, paar = profil.split('+'), F = Object.keys(MATCH.figuren), KOENNEN = +(process.env.KOENNEN || .5);
let rnd = 77; const zf = () => { rnd = (rnd + 0x6D2B79F5) | 0; let a = Math.imul(rnd ^ (rnd >>> 15), rnd | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
class Leitung { // wie TCP: Reihenfolge bleibt, ein Verlust hält alles dahinter auf
  constructor(p, an) { [this.weg, this.jit, this.verlust] = PROFIL[p]; this.an = an; this.zuletzt = 0; this.q = []; }
  rein(m, j) { let d = j + this.weg + zf() * this.jit; if (zf() < this.verlust) d += 200 + this.weg * 2; d = Math.max(d, this.zuletzt); this.zuletzt = d; this.q.push([d, m]); }
  takt(j) { while (this.q.length && this.q[0][0] <= j) this.an(this.q.shift()[1], j); }
}
const S = { korr: [], sprung: 0, vorrat: [], bytes: [], dauer: [], siege: {}, zuSpaet: 0, nach: 0, ticks: 0, sek: 0, verzug: [], geister: 0, abgelehnt: 0, falsch: 0, treffer: 0, bildTreffer: [], meinTreffer: [], michTreffer: [], ruck: 0, laufTicks: 0, unsichtbar: 0, luecke: [], schuesse: 0, serverSchuesse: 0, lebenSpaet: [] };
for (let n = 0; n < +runden; n++) { // AB = Nummer der ersten Runde, damit mehrere Läufe nebeneinander nicht dasselbe spielen
  const raum = new MatchRaum((n + +(process.env.AB || 0)) * 104729 + 17, 0), gaeste = []; let jetzt = 0;
  for (let i = 0; i < 4; i++) {
    const pr = paar[(i + n) % paar.length], x = { pr, naechstes: i * 3.1, weg: new Map(), i }; let s = null;
    x.hoch = new Leitung(pr, (m, j) => raum.nachricht(s, m, j));
    x.runter = new Leitung(pr, (m, j) => { if (typeof m !== 'string') { if (!x.g) { x.g = gastNeu(i, raum.plaetze, (b) => x.hoch.rein(b, jetzt)); x.g.z.saat = n * 7919 + i * 104729; } x.g.bild(m, j); } });
    s = raum.rein({ v: VERSION, schluessel: ('spieler' + i).padEnd(20, 'x'), name: 'S' + i, figur: F[(i + (n >> 1)) % 4] }, { senden: (m) => x.runter.rein(typeof m === 'string' ? m : m.slice(), jetzt), zu() { throw new Error('raus'); } }, 0); gaeste.push(x);
  }
  raum.los(0); let naechster = 0, fertig = null, x0 = 0;
  for (; ; jetzt++) {
    if (jetzt >= naechster) {
      const Z = raum.z, vor = Z.p.map((p) => p.leben); naechster = jetzt + raum.takt(jetzt);
      if (Z.t !== x0) for (const e of Z.ereignisse) if (e.art === 'schuss') S.serverSchuesse++; x0 = Z.t;
      Z.p.forEach((p, i) => { if (p.leben < vor[i]) { S.treffer++; const w = gaeste[i].weg.get(Z.t); if (w && Math.hypot(w[0] - p.x, w[1] - p.y) > .35) S.falsch++; } });
      for (const { i, g } of gaeste) if (g) Z.p.forEach((q, j) => { if (j !== i && !sieht(Z, i, j)) S.unsichtbar++; });
      if (raum.zustand !== 'laeuft') { fertig = Z; break; }
    }
    for (const x of gaeste) {
      x.hoch.takt(jetzt); x.runter.takt(jetzt); if (jetzt < x.naechstes || !x.g) continue; x.naechstes = Math.max(x.naechstes + 1000 / +fps, jetzt - 1000 / +fps);
      let alt = null;
      x.g.schritt(1000 / +fps, (z) => matchBot(z, 0, KOENNEN), jetzt, () => { alt = x.g.z.p.map((p) => [p.x, p.y, p.verdeckt, p.platz]); }, (z) => {
        x.weg.set(x.g.tick, [z.p[0].x, z.p[0].y]); S.laufTicks++;
        z.p.forEach((p, j) => { if (j && !p.verdeckt && alt[j] && !alt[j][2] && !p.platz && Math.hypot(p.x - alt[j][0], p.y - alt[j][1]) > .55) S.ruck++; });
        for (const e of z.ereignisse) if (e.art === 'schuss' && e.i === 0) S.schuesse++; else if (e.art === 'treffer' && e.sx !== undefined) { const q = z.p[e.i]; if (!q.verdeckt) (e.i ? e.von ? S.bildTreffer : S.meinTreffer : S.michTreffer).push(Math.hypot(e.sx - q.x, e.sy - q.y)); }
      });
    }
  }
  S.dauer.push(jetzt / 1000); S.zuSpaet += raum.zaehl.zuSpaet; S.nach += raum.zaehl.nachgeholt; const sieger = fertig.p.findIndex((p) => p.platz === 1); S.siege[gaeste[sieger].pr] = (S.siege[gaeste[sieger].pr] || 0) + 1;
  for (const { g } of gaeste) { S.korr.push(...g.stat.korrektur); S.sprung += g.stat.spruenge; S.vorrat.push(...g.stat.vorrat); S.verzug.push(...g.stat.verzug); S.luecke.push(...g.stat.luecke); S.bytes.push(g.stat.bytes / (jetzt / 1000)); S.ticks += g.tick; S.geister += g.stat.geister; S.abgelehnt += g.stat.abgelehnt; S.sek += jetzt / 1000; }
}
const q = (a, p) => { const b = Float64Array.from(a).sort(); return +(b[Math.min(b.length - 1, Math.floor(b.length * p))] || 0).toFixed(3); }, pro = (a, b) => (a / (b || 1) * 100).toFixed(1) + '%';
console.log(profil.padEnd(12), JSON.stringify({ dauer: q(S.dauer, .5), 'Korrektur >0,05': pro(S.korr.filter((d) => d > .05).length, S.korr.length), 'Korrektur 99%': q(S.korr, .99), max: q(S.korr, 1), 'Sprünge/min': +(S.sprung / S.sek * 60).toFixed(2), 'Eingaben zu spät': pro(S.zuSpaet, S.ticks), nachgeholt: S.nach, vorrat: [q(S.vorrat, .05), q(S.vorrat, .5)], 'andere hinter mir (Schritte)': [q(S.verzug, .5), q(S.verzug, .95)], 'Bildlücke 99% ms': q(S.luecke, .99), 'KB/s': +(q(S.bytes, .5) / 1024).toFixed(1), 'Schüsse abgelehnt': pro(S.abgelehnt, S.geister), 'Schüsse gezeigt/Server': [S.schuesse, S.serverSchuesse], 'Leben je Runde weg': +(S.treffer / S.dauer.length).toFixed(1), 'Treffer, wo ich mich nicht sah': pro(S.falsch, S.treffer), 'Abstand Schuss–Getroffener im Bild, Mitte und 95 %': { ich: [q(S.michTreffer, .5), q(S.michTreffer, .95)], 'von mir': [q(S.meinTreffer, .5), q(S.meinTreffer, .95)], andere: [q(S.bildTreffer, .5), q(S.bildTreffer, .95)] }, 'Ruckler anderer/min': +(S.ruck / S.laufTicks * 1800).toFixed(2), siege: S.siege }));
