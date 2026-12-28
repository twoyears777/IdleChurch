// LOGIK: Handy-Seite des Match-Multiplayers (ab 1.26.0). Aus den Bildern des Servers wird ein Spielstand, den Ansicht und Anzeige genauso lesen wie gegen Bots.
// Du bist hier immer Figur 0. Drei Zeiten gibt es (üblich in Online-Actionspielen):
//  - deine Figur läuft in der Zukunft des Servers: Deine Eingaben kommen an, kurz bevor er sie braucht. So reagiert sie sofort (vorausrechnen, dann abgleichen).
//  - die anderen siehst du ein klein wenig in der Vergangenheit, dafür weich zwischen zwei Bildern.
//  - Geschosse gehen von der einen in die andere Zeit über: Dein Schuss startet sofort und ist beim Gegner in seiner Zeit, seiner startet bei ihm und ist bei dir in deiner.
//    Deshalb trifft dich genau das, was du siehst, und du triffst, wo du es siehst.
// Reine Rechnung: Netz (js/system/matchnetz.js), Uhr und Eingaben kommen von außen. Getestet mit künstlichem Netz (werkzeuge/match/netz/netztest.mjs).
import { MATCH } from '../inhalte/match.js';
import { MATCH_NETZ as N } from '../inhalte/matchnetz.js';
import { alleinSchritt, wandAn, posaunen, RX, RY, LEER } from './match.js';
import { eingabePacken, bildLesen } from './matchpost.js';

const T = MATCH.takt, SCHRITT_MS = 1000 / T, STAU_MS = 200;
const mal = (a, b, t) => a + (b - a) * t;
const klemme = (v, von, bis) => Math.min(bis, Math.max(von, v));
const merke = (liste, v) => { liste.push(v); if (liste.length > 20000) liste.splice(0, 10000); };

// nr = mein Platz auf dem Server, plaetze = [{ figur }], senden(bytes)
export function gastNeu(nr, plaetze, senden) {
  const w = MATCH, n = plaetze.length, mir = (i) => (i === nr ? 0 : i < nr ? i + 1 : i), arten = [];
  plaetze.forEach((p, i) => { arten[mir(i)] = p.figur; });
  const z = { w, fern: true, auge: 0, t: 0, saat: 0, naechste: 1, manna: [], g: [], bauten: [], hirn: [], ereignisse: [], ende: false, sturm: { x: w.feld / 2, y: w.feld / 2 }, p: [] };
  let bilder = [], ich = null, tick = null, schuld = 0, tempo = 1, paket = [], sicht = null;
  let abstand = 6, hinten = 0, pause = false, sperre = 0, gerechnet = null, gestellt = 0, vorraete = []; // Uhr: gestellt = um so viel habe ich sie schon vorgestellt
  let versatz = [], ox = 0, oy = 0, geister = [], eigeneBauten = [], schlange = [], schuesse = new Map(), weg = new Set(), naechste = 1;
  const ein = new Map();
  const stat = { korrektur: [], spruenge: 0, vorrat: [], bytes: 0, bilder: 0, luecke: [], verzug: [], abgelehnt: 0, geister: 0 };

  // ---------- ein Bild vom Server ----------
  function bild(daten, jetzt) {
    const b = bildLesen(daten); if (!b || b.p.length !== n) return false;
    if (gerechnet !== null && jetzt - gerechnet > STAU_MS && !pause) { pause = true; sperre = jetzt + 120; } // das Handy hing: Was jetzt auf einmal ankommt, ist alt
    const vor = bilder[bilder.length - 1]; if (vor && b.t <= vor.t) return false; // doppelt oder veraltet
    stat.bytes += daten.length; stat.bilder++; if (vor) merke(stat.luecke, jetzt - vor.an);
    b.an = jetzt; const p = []; b.p.forEach((q, i) => { q.art = arten[mir(i)]; q.haftVon = q.haftVon >= 0 ? mir(q.haftVon) : -1; q.vx = q.vy = 0; p[mir(i)] = q; }); b.p = p;
    for (const g of b.g) g.von = mir(g.von);
    for (const c of b.bauten) c.von = mir(c.von);
    bilder.push(b); if (bilder.length > 45) bilder.shift();
    versatz.push(b.t - jetzt / SCHRITT_MS); if (versatz.length > 90) versatz.shift();
    for (const e of b.ereignisse) { if (e.i !== undefined && e.i >= 0) e.i = mir(e.i); if (e.von !== undefined && e.von >= 0) e.von = mir(e.von); annehmen(e); }
    if (tick === null) { tick = b.t + 6; start(b); }
    uhr(b, jetzt); schuesseAnnehmen(b); abgleichen(b);
    return true;
  }
  function start(b) { z.p = b.p.map((p, i) => stand(p, i)); }
  const stand = (p, i) => (p.verdeckt ? { ...VERSTECKT, art: arten[i], platz: p.platz, ko: p.ko, imSturm: false, kraft: false, verdeckt: true, x: z.p[i]?.x ?? 0, y: z.p[i]?.y ?? 0, blick: z.p[i]?.blick ?? 0 } : { ...p, art: arten[i] });

  // Meine Uhr läuft so weit voraus, dass meine Eingaben gerade noch rechtzeitig beim Server sind: je besser das Netz, desto näher bin ich an seiner Zeit
  function uhr(b, jetzt) {
    if (pause) { // nach einem Aussetzer: Uhr am ersten frischen Bild neu stellen, nie anhand alter Bilder aus einem Stau (sperre). Auch abstand bleibt so lange, wie er war
      if (jetzt < sperre) return;
      if (Math.abs(tick - b.t - abstand) > 1) { tick = b.t + abstand; ein.clear(); paket = []; vorraete = []; }
      pause = false; sperre = jetzt + 600; return;
    }
    if (!ein.size || b.vorrat === 127) return; // 127 = der Server hat noch nichts von mir
    merke(stat.vorrat, b.vorrat);
    if (b.vorrat > -12 && b.vorrat < 25) { // was hätte ich ohne Verstellen gehabt? Davon zählen die knappen, nicht die einzelnen Aussetzer
      vorraete.push(b.vorrat - gestellt); if (vorraete.length > 120) vorraete.shift();
      const knapp = [...vorraete].sort((x, y) => x - y)[Math.floor(vorraete.length * N.knappAnteil)];
      tempo = klemme(1 + (N.vorratTicks - knapp - gestellt) * 0.05, 0.94, vorraete.length < 15 ? 1.05 : 1.12);
    }
    if (b.vorrat >= 0 && b.vorrat <= 12) { abstand = klemme(tick - b.t, 2, 20); hinten = 0; } else if (jetzt >= sperre && (b.vorrat > 25 || (b.vorrat < 0 && ++hinten >= 10))) { // geht ganz falsch: springen, aber nicht zweimal, bevor der Server geantwortet hat
      tick = b.vorrat < -100 ? b.t + abstand : Math.round(tick + 2 - b.vorrat); hinten = 0; sperre = jetzt + 800; vorraete = [];
    }
  }

  // Meine Figur: Stand des Servers + alle Eingaben, die er noch nicht kannte. Kleine Abweichungen werden weich ausgeglichen (ox, oy)
  function abgleichen(b) {
    const s = b.p[0], neu = { ...s, art: arten[0] }, probe = { w, fern: true, auge: 0, naechste: 0, g: [], ereignisse: [], bauten: [...b.bauten, ...eigeneBauten.map((c) => ({ ...c }))], p: [neu, ...b.p.slice(1).map((p, k) => stand(p, k + 1))], t: b.t };
    if (!s.platz) for (let t = Math.max(1, b.t + 1); t <= tick; t++) { probe.t = t; alleinSchritt(probe, 0, ein.get(t) || LEER); }
    for (const t of ein.keys()) if (t < b.t - 5) ein.delete(t);
    if (ich && !s.platz) {
      const dx = ich.x - neu.x, dy = ich.y - neu.y, d = Math.sqrt(dx * dx + dy * dy); merke(stat.korrektur, d);
      if (d > 2.5) { ox = oy = 0; stat.spruenge++; } else { ox += dx; oy += dy; }
    }
    ich = neu;
  }

  // ---------- Geschosse ----------
  // Mein Schuss ist beim Server angekommen: ab jetzt gehört er zu dem, den ich schon zeige (der Reihe nach, nie zu einem, den ich erst danach abgegeben habe)
  function meinSchuss(e) {
    const o = geister[0] && geister[0].seit <= e.t ? geister.shift() : { zeigId: naechste++, weg: -1, k: 0, von: 0, art: e.figur, q: e.ziel, x0: e.x, y0: e.y, seit: e.t, weite: w.figuren[e.figur].weite };
    schuesse.set(e.g, o); o.bestaetigt = e.t;
  }
  function schuesseAnnehmen(b) {
    const da = new Set();
    for (const g of b.g) {
      da.add(g.id); let o = schuesse.get(g.id);
      if (!o) {
        o = { zeigId: naechste++, weg: -1, k: 0 }; schuesse.set(g.id, o);
      }
      Object.assign(o, { von: g.von, art: g.art, q: g.q, x0: g.x0, y0: g.y0, seit: g.seit, weite: g.weite, traf: g.traf });
    }
    geister = geister.filter((o) => { if (b.t < o.seit + N.nachholTicks + 4) return true; o.fertig = true; stat.abgelehnt++; return false; }); // der Server kennt ihn nicht: war wohl nichts
    for (const [id, o] of schuesse) if (!da.has(id) && o.fertig && b.t > (o.bestaetigt ?? o.seit) + 40) schuesse.delete(id);
  }
  const alle = function* () { yield* schuesse.values(); yield* geister; };
  function schuesseBewegen(verzug) {
    z.g = [];
    for (const o of alle()) {
      if (o.fertig) continue;
      const a = w.figuren[o.art], v = a.flug / T, alter = tick - o.seit + 1; let lag = verzug;
      if (o.von === 0) lag = Math.min(verzug, 0.3 * alter); else {
        // Wie sehr fliegt er auf mich zu? k = 0: ganz in der Zeit des Schützen, 1: ganz in meiner
        const [mx, my] = a.bogen ? [o.x0 + RX[o.q] * o.weite, o.y0 + RY[o.q] * o.weite] : [o.x0, o.y0], p = z.p[0], dx = p.x - mx, dy = p.y - my, lauf = a.bogen ? o.weite : dx * RX[o.q] + dy * RY[o.q], quer = a.bogen ? Math.sqrt(dx * dx + dy * dy) : Math.abs(dy * RX[o.q] - dx * RY[o.q]);
        const nah = p.platz ? 0 : klemme((3.5 - quer) / 2, 0, 1) * (lauf > 0 || quer < 1 ? 1 : 0), start = (alter - verzug) * v, soll = nah * klemme(start / Math.max(0.2, lauf - verzug * v - 0.6), 0, 1);
        o.k = klemme(soll, o.k - 0.08, o.k + 0.25); lag = verzug * (1 - o.k);
      }
      const jetzt = (alter - lag) * v; if (jetzt <= 0) continue;
      const vorher = Math.max(0, o.weg); let nun = klemme(jetzt, vorher, vorher + 3 * v + (o.weg < 0 ? 9 : 0)), ende = null;
      if (o.weg < 0) o.gezeigt = tick;
      if (o.trefferTick && !a.durch && (o.trefferTick - o.seit + 1) * v <= nun + 1e-6) { nun = Math.min(nun, (o.trefferTick - o.seit + 1) * v); ende = 'treffer'; }
      if (a.bogen) { if (nun >= o.weite) { nun = o.weite; const x = o.x0 + RX[o.q] * nun, y = o.y0 + RY[o.q] * nun, zelt = z.bauten.find((c) => c.haelt && c.von !== o.von && nah2(c, x, y) < (c.r + 0.1) * (c.r + 0.1)); ende = zelt ? { art: 'abgefangen', x, y, was: zelt.art } : { art: 'landet', x, y }; } } else if (!ende) {
        for (let l = vorher; l < nun && !ende;) {
          const m = Math.min(nun, l + 0.1), x = o.x0 + RX[o.q] * m, y = o.y0 + RY[o.q] * m, c = z.bauten.find((k) => k.von !== o.von && !w.spezial[k.art].flach && nah2(k, x, y) < (k.r + 0.1) * (k.r + 0.1));
          if (m > w.koerper && wandAn(z, x, y)) { nun = l; ende = { art: 'prallt', x, y, figur: o.art }; } else if (c) { nun = l; ende = { art: 'abgefangen', x, y, was: c.art }; }
          l = m;
        }
        if (!ende && nun >= o.weite) { nun = o.weite; ende = 'aus'; }
      }
      o.weg = nun; if (ende) { o.fertig = true; if (ende.art) z.ereignisse.push(ende); continue; }
      z.g.push({ id: o.zeigId, von: o.von, art: o.art, q: o.q, x: o.x0 + RX[o.q] * nun, y: o.y0 + RY[o.q] * nun, weg: nun, weite: o.weite, zx: o.x0 + RX[o.q] * o.weite, zy: o.y0 + RY[o.q] * o.weite, seit: o.gezeigt });
    }
  }
  const nah2 = (c, x, y) => (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y);

  // ---------- Ereignisse: jedes zu der Zeit zeigen, in der man es auch sieht ----------
  function annehmen(e) {
    if ((e.art === 'treffer' || e.art === 'geschuetzt') && e.g !== undefined) e.schuss = true;
    if (e.i === 0 && e.art === 'schuss') { meinSchuss(e); return; } // habe ich schon vorausgerechnet
    if (e.i === 0 && e.art === 'spezial') return;
    if (e.i === 0 && e.art === 'manna') weg.add(e.id);
    schlange.push(e);
  }
  function ereignisseZeigen(verzug) {
    if (!schlange.length) return;
    schlange = schlange.filter((e) => {
      const o = e.schuss ? schuesse.get(e.g) : null; if (o && !o.trefferTick) o.trefferTick = e.t;
      let dran = e.i === 0 || sicht >= e.t;
      if (o && e.i !== 0 && !o.fertig && tick < e.t + verzug + 4) { const v = w.figuren[o.art].flug / T; dran = o.weg >= (e.t - o.seit + 1) * v - 0.05; }
      if (!dran) return true;
      if (o && o.weg >= 0) { e.sx = o.x0 + RX[o.q] * o.weg; e.sy = o.y0 + RY[o.q] * o.weg; } // wo der Schuss dabei zu sehen ist
      if (sicht - e.t < 60) z.ereignisse.push(e); // Altes nach einem Aussetzer nicht mehr abspielen
      if (e.art === 'ende') z.ende = true;
      return false;
    });
  }

  // ---------- die anderen: weich zwischen zwei Bildern, ein wenig in der Vergangenheit ----------
  function sichtStellen(jetzt) {
    if (!versatz.length) { sicht = Math.min((sicht ?? tick) + 1, bilder[bilder.length - 1].t + 2, tick); return; }
    const best = Math.max(...versatz), sort = [...versatz].sort((a, b) => a - b), schlecht = sort[Math.floor(sort.length * 0.1)];
    const ziel = jetzt / SCHRITT_MS + best - klemme(1.3 + (best - schlecht), 1.3, 9), neuste = bilder[bilder.length - 1].t;
    if (sicht === null || Math.abs(ziel - sicht) > 15) sicht = ziel; else sicht += klemme(1 + (ziel - sicht) * 0.08, 0.8, 1.3);
    sicht = Math.min(sicht, neuste + 2, tick);
  }
  function andereStellen() {
    let a = bilder[0], b = null; for (const x of bilder) { if (x.t <= sicht) a = x; else { b = x; break; } }
    const k = b ? klemme((sicht - a.t) / (b.t - a.t), 0, 1) : 0, delta = Math.max(0, Math.round(tick - sicht));
    for (let i = 1; i < n; i++) {
      const p = a.p[i], q = b?.p[i], s = stand(p, i);
      if (!p.verdeckt) {
        if (q && !q.verdeckt && nah2(p, q.x, q.y) < 4) { s.x = mal(p.x, q.x, k); s.y = mal(p.y, q.y, k); s.vx = (q.x - p.x) / (b.t - a.t) * T; s.vy = (q.y - p.y) / (b.t - a.t) * T; }
        s.zuletzt += delta; s.schutz += delta; s.haft += delta; // ihre Zeitangaben in meine Zeit umrechnen
      }
      z.p[i] = s;
    }
    return { a, delta };
  }

  // ---------- jeder Rechenschritt ----------
  function einSchritt(eingabe, jetzt) {
    tick++; z.ereignisse = [];
    const neuste = bilder[bilder.length - 1];
    sichtStellen(jetzt); const { a, delta } = andereStellen(), verzug = klemme(tick - sicht, 0, 20); merke(stat.verzug, verzug);
    z.t = Math.max(0, tick); z.auge = neuste.auge;
    eigeneBauten = eigeneBauten.filter((c) => tick < c.seit + 24 && !neuste.bauten.some((d) => d.von === 0 && d.art === c.art && d.seit >= c.seit - 1));
    z.bauten = [...neuste.bauten.filter((c) => c.bis > tick - 12), ...eigeneBauten];
    z.manna = a.manna.filter((m) => !weg.has(m.id)).map((m) => ({ ...m, ab: m.ab + (m.ab > a.t ? delta : 0) }));
    // meine Figur sofort
    const spielt = tick > 0 && !ich.platz && !neuste.ende && jetzt - neuste.an < N.stehtMs, e = spielt ? eingabe(z) || LEER : LEER;
    ein.set(tick, e); paket.push(e);
    if (neuste.ende) paket = []; // Runde vorbei: nichts mehr schicken, sonst hielte der Server das für Eingaben der Revanche und stellte dort die Uhr falsch
    if (paket.length >= 2 || e.feuer || e.spezial) { senden(eingabePacken(tick - paket.length + 1, paket)); paket = []; }
    if (spielt) {
      const probe = { ...z, p: [ich, ...z.p.slice(1).map((p) => ({ ...p, x: p.x + (p.vx || 0) * verzug / T, y: p.y + (p.vy || 0) * verzug / T }))], t: tick, g: [], ereignisse: [], bauten: [...z.bauten] };
      alleinSchritt(probe, 0, e); z.ereignisse.push(...probe.ereignisse);
      for (const g of probe.g) { geister.push({ zeigId: naechste++, weg: -1, k: 0, von: 0, art: g.art, q: g.q, x0: g.x, y0: g.y, seit: tick, weite: g.weite }); stat.geister++; }
      for (const c of probe.bauten) if (!z.bauten.includes(c)) { c.id = naechste++; eigeneBauten.push(c); z.bauten.push(c); }
    }
    ox *= 0.82; oy *= 0.82; if (ox * ox + oy * oy < 1e-5) ox = oy = 0;
    const platz = ich.platz === 1 && !z.ende ? 0 : ich.platz; // gewonnen hat man erst, wenn man den Letzten auch fallen sieht
    z.p[0] = { ...ich, platz, x: ich.x + ox, y: ich.y + oy };
    const je = w.posaunen.alleSek * T; if (tick > 0 && tick % je === 0 && tick <= w.posaunen.anzahl * je) z.ereignisse.push({ art: 'posaune', n: tick / je });
    schuesseBewegen(verzug); ereignisseZeigen(verzug);
    if (weg.size > 40) weg = new Set([...weg].slice(-20));
  }
  return {
    z, stat, bild,
    // dt = ms seit dem letzten Bild auf dem Schirm, vorSchritt() vor und nachSchritt() nach jedem Rechenschritt. → Anteil 0…1 bis zum nächsten
    schritt(dt, eingabe, jetzt, vorSchritt = () => {}, nachSchritt = () => {}) {
      if (!bilder.length) return 0;
      gerechnet = jetzt; if (dt > STAU_MS) { pause = true; sperre = jetzt + 120; }
      schuld = Math.min(schuld + dt * tempo, 250); gestellt += dt * (tempo - 1) / SCHRITT_MS;
      while (schuld >= SCHRITT_MS) { schuld -= SCHRITT_MS; vorSchritt(); einSchritt(eingabe, jetzt - schuld); nachSchritt(z); }
      return schuld / SCHRITT_MS;
    },
    unterbrochen(jetzt) { pause = true; sperre = jetzt + 120; versatz = []; paket = []; }, // Verbindung war weg oder die App im Hintergrund
    get tick() { return tick; }, get sicht() { return sicht; }, get bereit() { return bilder.length > 0; }, get posaunen() { return posaunen(z); },
    get letztesBild() { return bilder.length ? bilder[bilder.length - 1].an : null; },
  };
}
const VERSTECKT = { leben: 0, lauf: 0, vorrat: 0, spezial: 0, laden: 0, pause: 0, treffer: 0, zuletzt: -999, schutz: 0, haft: 0, haftVon: -1, sprung: 0, sprungQ: 0, sturm: 0, vx: 0, vy: 0 };
