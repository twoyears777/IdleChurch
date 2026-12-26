// Handy-Seite: rechnet die eigene Figur voraus, gleicht mit dem Server ab, zeigt Gegner leicht verzögert und Geschosse in der eigenen Zeit
import { bewegen, ARTEN, TICK, RX, RY, W, FELSEN } from './kern.mjs';
import { eingabePacken, bildLesen } from './post.mjs';
const PUFFER_MAX = +(globalThis.process?.env?.PMAX || 4);
export class Gast {
  constructor(nr, arten, senden) { this.nr = nr; this.arten = arten; this.senden = senden; this.tick = 0; this.ein = new Map(); this.bilder = []; this.ich = null; this.g = new Map(); this.paket = []; this.schuld = 0; this.tempo = 1; this.puffer = 2; this.hinten = 0; this.abstand = 0; this.pause = false; this.sperre = 0; this.ruhigSeit = 0; this.stat = { korrektur: [], sprung: 0, vorrat: [], bytes: 0, luecke: [] }; this.weg = new Map(); }
  bild(daten, jetzt) {
    const b = bildLesen(daten); this.stat.bytes += daten.length + 6; b.an = jetzt; b.p.forEach((p, i) => { p.art = this.arten[i]; });
    const vor = this.bilder[this.bilder.length - 1]; if (vor && b.t <= vor.t) return; // doppelt oder veraltet
    if (vor) this.stat.luecke.push(jetzt - vor.an);
    this.bilder.push(b); if (this.bilder.length > 40) this.bilder.shift();
    for (const g of b.g) this.g.set(g.id, g);
    if (!this.tick) this.tick = b.t + 6;
    // Uhr: Eingaben sollen 2 bis 4 Ticks vor ihrem Einsatz beim Server sein
    if (this.ein.size) { this.stat.vorrat.push(b.vorrat); if (b.vorrat < 1) { this.puffer = Math.min(PUFFER_MAX, this.puffer + 1); this.ruhigSeit = jetzt; } else if (jetzt - this.ruhigSeit > 8000) { this.puffer = Math.max(2, this.puffer - 1); this.ruhigSeit = jetzt; }
      this.tempo = b.vorrat < this.puffer ? 1.12 : b.vorrat > this.puffer + 3 ? 0.92 : 1; if (b.vorrat >= 0 && b.vorrat <= 6) { this.abstand = this.tick - b.t; this.hinten = 0; if (jetzt >= this.sperre) this.pause = false; }
      // Uhr neu stellen, aber nie anhand alter Bilder aus einem Stau (sperre) und nicht zweimal, bevor der Server geantwortet hat
      else if (jetzt >= this.sperre) {
        if (this.pause) { this.tick = b.t + (this.abstand || 8); this.ein.clear(); this.paket = []; this.pause = false; this.sperre = jetzt + 600; } // nach echtem Aussetzer: neu stellen
        else if (b.vorrat > 25 || (b.vorrat < 0 && ++this.hinten >= 10)) { this.tick += this.puffer - b.vorrat; this.hinten = 0; this.sperre = jetzt + 800; } // sonst nur nachziehen
      } }
    const s = b.p[this.nr], neu = { art: s.art, x: s.x, y: s.y };
    for (let t = b.t + 1; t <= this.tick; t++) { const e = this.ein.get(t); if (e) bewegen(neu, e); }
    for (const t of this.ein.keys()) if (t < b.t - 5) this.ein.delete(t);
    if (this.ich && !s.platz) { const d = Math.sqrt((neu.x - this.ich.x) ** 2 + (neu.y - this.ich.y) ** 2); this.stat.korrektur.push(d); if (d > 1.5) this.stat.sprung++; }
    this.ich = { ...s, x: neu.x, y: neu.y };
  }
  // jetzt = Uhr des Handys, dt = ms seit dem letzten Bild. Feste Ticks, egal ob 30, 60 oder 120 Bilder je Sekunde.
  schritt(dt, waehlen, jetzt) {
    if (!this.ich) return; if (dt > 300) { this.pause = true; this.sperre = jetzt + 120; } this.schuld = Math.min(this.schuld + dt * this.tempo, 250);
    while (this.schuld >= 1000 / TICK) {
      this.schuld -= 1000 / TICK; this.tick++; const e = this.ich.platz ? { lauf: 0, richtung: 0, feuer: 0, ziel: 0 } : waehlen(this.sicht(jetzt), this.nr);
      this.ein.set(this.tick, e); bewegen(this.ich, e); this.weg.set(this.tick, [this.ich.x, this.ich.y]); this.paket.push(e);
      if (this.paket.length >= 2) { this.senden(eingabePacken(this.tick - this.paket.length + 1, this.paket)); this.paket = []; }
    }
  }
  sicht(jetzt) {
    const l = this.bilder, zeit = l[l.length - 1], b = l[Math.max(0, l.length - 3)], b2 = l[Math.max(0, l.length - 2)], k = Math.min(1, (jetzt - zeit.an) / (2000 / TICK));
    const p = b.p.map((q, i) => { const n = b2.p[i]; return { ...n, x: q.x + (n.x - q.x) * k, y: q.y + (n.y - q.y) * k, vx: (n.x - q.x) * TICK / 2, vy: (n.y - q.y) * TICK / 2 }; });
    p[this.nr] = this.ich; const g = [];
    for (const [id, s] of this.g) { const a = ARTEN[s.art], w = (this.tick - s.seit) * a.flug / TICK; if (w > a.weite) { this.g.delete(id); continue; } g.push({ id, von: s.von, art: s.art, w: s.w, x: s.x + RX[s.w] * w, y: s.y + RY[s.w] * w }); }
    return { t: this.tick, p, g, manna: zeit.manna };
  }
}
