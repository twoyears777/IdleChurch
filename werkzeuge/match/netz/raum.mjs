// Ein Match-Raum auf dem Server. Kennt weder WebSocket noch Cloudflare, damit er sich ohne beides testen lässt.
import { neu, schritt, bot, NAMEN, TICK, LEER } from './kern.mjs';
import { VERSION, eingabeLesen, bildPacken } from './post.mjs';
export const R = { plaetze: 8, bildAlle: 2, wartenMs: 10 * 60e3, alleinMs: 15e3, rundeMs: 200e3, wiederMs: 30e3, haltenTicks: 8, vorausTicks: 45, nachrichtenJeSek: 45, laengeMax: 256 };
export class Raum {
  constructor(saat, jetzt) { this.saat = saat; this.zustand = 'warten'; this.sitze = []; this.seit = jetzt; this.leerSeit = jetzt; this.z = null; this.schuld = 0; this.letzter = jetzt; this.zaehl = { zuSpaet: 0, kaputt: 0, raus: 0, puffer: 0 }; }
  // hallo = { v, schluessel, name, art }; draht = { senden(daten), zu(code, grund) }
  rein(hallo, draht, jetzt) {
    if (!hallo || hallo.v !== VERSION) { draht.zu(4001, 'version'); return null; }
    if (typeof hallo.schluessel !== 'string' || !/^[a-z0-9]{16,40}$/.test(hallo.schluessel)) { draht.zu(4002, 'schluessel'); return null; }
    let s = this.sitze.find((x) => x.schluessel === hallo.schluessel);
    if (s) { if (s.draht && s.draht !== draht) { const alt = s.draht; s.draht = null; alt.zu(4003, 'ersetzt'); } }
    else {
      if (this.zustand !== 'warten') { draht.zu(4004, 'laeuft'); return null; }
      if (this.sitze.length >= R.plaetze) { draht.zu(4005, 'voll'); return null; }
      s = { nr: this.sitze.length, schluessel: hallo.schluessel, name: String(hallo.name || '').replace(/[^\p{L}\p{N} _.-]/gu, '').slice(0, 16) || 'Gast', art: NAMEN.includes(hallo.art) ? hallo.art : 'mose' };
      this.sitze.push(s);
    }
    Object.assign(s, { draht, ein: s.ein || new Map(), letzte: s.letzte || LEER, letzteTick: s.letzteTick || 0, neuster: 0, fenster: jetzt, anzahl: 0, wegSeit: 0 });
    this.leerSeit = 0; this.lage(); return s;
  }
  lage() { const m = JSON.stringify({ art: 'lage', zustand: this.zustand, sitze: this.sitze.map((s) => ({ nr: s.nr, name: s.name, figur: s.art, da: !!s.draht })) }); for (const s of this.sitze) this.senden(s, m); }
  senden(s, m) { if (!s.draht) return; try { s.draht.senden(m, s); } catch { this.raus(s, s.draht, this.letzter); } }
  raus(s, draht, jetzt) { if (s.draht !== draht) return; s.draht = null; s.wegSeit = jetzt; s.ein.clear(); if (this.zustand === 'warten') { this.sitze = this.sitze.filter((x) => x !== s); this.sitze.forEach((x, i) => { x.nr = i; }); } if (!this.sitze.some((x) => x.draht)) this.leerSeit = jetzt; else this.lage(); }
  nachricht(s, daten, jetzt) {
    if (jetzt - s.fenster >= 1000) { s.fenster = jetzt; s.anzahl = 0; }
    if (++s.anzahl > R.nachrichtenJeSek || (daten.length ?? daten.byteLength ?? 0) > R.laengeMax) return this.rauswurf(s, 4008, 'zu viel', jetzt);
    if (typeof daten === 'string') { let m; try { m = JSON.parse(daten); } catch { return this.kaputt(s, jetzt); } if (m?.art === 'los' && s.nr === 0 && this.zustand === 'warten') this.los(jetzt); else if (m?.art === 'ping') this.senden(s, JSON.stringify({ art: 'pong', n: Number(m.n) || 0 })); return; }
    const e = eingabeLesen(daten); if (!e) return this.kaputt(s, jetzt);
    if (this.zustand !== 'laeuft') return;
    s.neuster = e.tick + e.liste.length - 1; // auch wenn er verworfen wird: nur so merkt das Handy, dass seine Uhr falsch geht
    e.liste.forEach((x, i) => { const t = e.tick + i; if (t <= this.z.t) { this.zaehl.zuSpaet++; return; } if (t > this.z.t + R.vorausTicks) { this.zaehl.puffer++; return; } if (!s.ein.has(t)) s.ein.set(t, x); });
  }
  kaputt(s, jetzt) { this.zaehl.kaputt++; s.kaputt = (s.kaputt || 0) + 1; if (s.kaputt >= 3) this.rauswurf(s, 4007, 'kaputt', jetzt); }
  rauswurf(s, code, grund, jetzt) { this.zaehl.raus++; const d = s.draht; this.raus(s, d, jetzt); d?.zu(code, grund); }
  los(jetzt) { this.zustand = 'laeuft'; const arten = this.sitze.map((s) => s.art); while (arten.length < R.plaetze) arten.push(NAMEN[arten.length % 4]); this.z = neu(this.saat, arten); this.arten = arten; this.seit = this.letzter = jetzt; this.schuld = 0; this.schuesse = []; this.blick = new Uint8Array(8); this.lage(); }
  // true = Raum bleibt, false = Raum schließen (nichts darf ewig laufen, jede offene Sekunde kostet)
  takt(jetzt) {
    if (this.zustand === 'warten') { if (jetzt - this.seit > R.wartenMs || (this.leerSeit && jetzt - this.leerSeit > R.alleinMs)) return this.ende('leer'); return true; }
    if (this.zustand !== 'laeuft') return false;
    if ((this.leerSeit && jetzt - this.leerSeit > R.alleinMs) || jetzt - this.seit > R.rundeMs) return this.ende('zeit');
    this.schuld += Math.max(0, jetzt - this.letzter); this.letzter = jetzt; const dt = 1000 / TICK; let n = 0;
    while (this.schuld >= dt && n < 5) { this.schuld -= dt; n++; this.einTick(jetzt); if (this.z.ende) return this.ende('fertig'); }
    if (n === 5) this.schuld = 0; // nach einem Hänger nicht im Zeitraffer nachholen
    return true;
  }
  einTick(jetzt) {
    const t = this.z.t + 1;
    const ein = this.z.p.map((p, i) => {
      const s = this.sitze[i]; if (!s || (!s.draht && jetzt - s.wegSeit > 1000) || t - Math.max(s.letzteTick, 60) > 45) { if (s?.ein.has(t)) { s.letzte = s.ein.get(t); s.letzteTick = t; s.ein.delete(t); return s.letzte; } return bot(this.z, i, 0.5); } // Platz leer, Verbindung weg oder Handy still: Bot spielt weiter
      const e = s.ein.get(t); s.ein.delete(t);
      if (e) { s.letzte = e; s.letzteTick = t; return e; }
      return t - s.letzteTick <= R.haltenTicks ? { ...s.letzte, feuer: 0 } : LEER; // kurze Lücke: weiterlaufen, nie von selbst schießen
    });
    schritt(this.z, ein); ein.forEach((e, i) => { if (e.lauf) this.blick[i] = e.richtung; });
    for (const e of this.z.ereignisse) if (e.art === 'schuss') { const x = e.g; this.schuesse.push({ id: x.id, seit: x.seit, w: x.w, von: x.von, art: x.art, x0: this.z.p[x.von].x, y0: this.z.p[x.von].y }); }
    if (this.z.t % R.bildAlle === 0 || this.z.ende) { for (const s of this.sitze) if (s.draht) this.senden(s, bildPacken(this.z, s.neuster ? s.neuster - this.z.t : 0, this.schuesse, this.blick)); this.schuesse = []; }
  }
  ende(grund) {
    this.grund = grund; const m = JSON.stringify({ art: 'ende', grund, plaetze: this.z?.p.map((p) => p.platz), ko: this.z?.p.map((p) => p.ko) });
    for (const s of this.sitze) this.senden(s, m);
    if (grund === 'fertig' && this.sitze.some((s) => s.draht)) { // Revanche: Raum und Code bleiben, wer weg ist, fliegt raus, neue Saat
      this.zustand = 'warten'; this.seit = this.letzter; this.saat = Math.imul(this.saat ^ this.z.saat, 48271) | 0; this.z = null;
      this.sitze = this.sitze.filter((s) => s.draht); this.sitze.forEach((s, i) => { s.nr = i; s.ein.clear(); s.letzteTick = 0; s.neuster = 0; s.letzte = LEER; }); this.lage(); return true;
    }
    this.zustand = 'ende'; for (const s of this.sitze) { const d = s.draht; s.draht = null; d?.zu(1000, 'ende'); } return false;
  }
}
