// Tests: Match mit Freunden (ab 1.26.0) – Nachrichten, Raum auf dem Server, Handy-Seite. Langer Lauf mit künstlichem Netz: werkzeuge/match/netz/netztest.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MATCH } from '../js/inhalte/match.js';
import { MATCH_NETZ as N } from '../js/inhalte/matchnetz.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { matchNeu, matchSchritt, matchBot, matchBesetzung, matchSumme, alleinSchritt, sieht, LEER } from '../js/logik/match.js';
import { VERSION, eingabePacken, eingabeLesen, bildPacken, bildLesen } from '../js/logik/matchpost.js';
import { MatchRaum } from '../js/logik/matchraum.js';
import { gastNeu } from '../js/logik/matchgast.js';
import { nameSauber, rueckwegCode } from '../js/logik/matchstand.js';
import { matchVersion, moduleVon } from '../werkzeuge/match/version.mjs';
import { anschluss, zuOft } from '../server/match/bremse.mjs';

const lies = (d) => readFileSync(new URL('../' + d, import.meta.url), 'utf8');
const schluessel = (i) => ('spieler' + i).padEnd(20, 'x'), FIGUREN = Object.keys(MATCH.figuren);
const hallo = (i, mehr = {}) => ({ v: VERSION, schluessel: schluessel(i), name: 'Spieler' + i, figur: FIGUREN[i % 4], ...mehr });
const leitung = () => { const d = { post: [], bilder: [], zu: null, senden(m) { if (typeof m === 'string') d.post.push(JSON.parse(m)); else d.bilder.push(m.slice()); } }; return { senden: (m) => d.senden(m), zu: (code) => { d.zu = code; }, d }; };
const lage = (l) => l.d.post.filter((m) => m.art === 'lage').at(-1);

test('Eingaben: was gepackt wird, kommt genauso an; Kaputtes wird abgewiesen, Übertriebenes begrenzt', () => {
  const e = [{ lauf: 7, richtung: 200, feuer: 1, ziel: 255, weit: 15, spezial: 0 }, { lauf: 0, richtung: 0, feuer: 0, ziel: 3, weit: 0, spezial: 2 }];
  assert.deepEqual(eingabeLesen(eingabePacken(-40, e)), { tick: -40, liste: e });
  for (const b of [null, 'x', new Uint8Array(0), new Uint8Array(7), new Uint8Array([1, 0, 0, 9, 0, 0, 0, 0]), eingabePacken(1, e).subarray(0, 9)]) assert.equal(eingabeLesen(b), null);
  const x = eingabeLesen(new Uint8Array([1, 0, 1, 1, 255, 1, 2, 255])).liste[0]; assert.deepEqual([x.feuer, x.spezial, x.weit], [2, 2, 15]);
});

test('Bild: Sichtbare kommen genau an, Versteckte gar nicht, und es bleibt klein', () => {
  const z = matchNeu(5, matchBesetzung('mose')); let max = 0, versteckt = 0;
  while (!z.ende) {
    matchSchritt(z, z.p.map((_, i) => matchBot(z, i, 0.6)));
    const b = bildPacken(z, 1, z.t, 3, []), y = bildLesen(b); max = Math.max(max, b.length); assert.equal(y.t, z.t); assert.equal(y.vorrat, 3);
    z.p.forEach((q, j) => {
      const r = y.p[j]; assert.equal(r.verdeckt, !sieht(z, 1, j)); assert.equal(r.platz, q.platz); assert.equal(r.ko, q.ko);
      if (r.verdeckt) { versteckt++; assert.deepEqual(Object.keys(r).sort(), ['imSturm', 'ko', 'kraft', 'platz', 'verdeckt']); assert.ok(!r.imSturm && !r.kraft); return; }
      for (const k of ['x', 'y', 'leben', 'lauf', 'blick', 'vorrat', 'spezial', 'laden', 'pause', 'treffer', 'sprung', 'sprungQ', 'sturm', 'imSturm', 'kraft']) assert.equal(r[k], q[k], k);
      assert.equal(z.t < r.schutz, z.t < q.schutz); assert.equal(z.t < r.haft, z.t < q.haft); if (q.haft > z.t) assert.equal(r.haftVon, q.haftVon);
    });
    assert.deepEqual(y.g.map((g) => [g.id, g.von, g.art, g.q]), z.g.map((g) => [g.id, g.von, g.art, g.q])); assert.deepEqual(y.manna.map((m) => [m.id, m.x, m.ab]), z.manna.map((m) => [m.id, m.x, m.ab])); assert.equal(y.bauten.length, z.bauten.length);
  }
  assert.ok(versteckt > 100, 'Büsche kamen vor'); assert.ok(max < 260, 'größtes Bild ohne Ereignisse: ' + max);
  for (const b of [null, new Uint8Array(3), new Uint8Array([2, 0, 1, 0, 0, 68, 200, 200]), new Uint8Array([9, 0, 0, 0, 0, 0, 0, 0])]) assert.equal(bildLesen(b), null);
});

test('Namen: nur Buchstaben, Zahlen, Leerzeichen und nicht zu lang', () => {
  assert.equal(nameSauber('  Lu<b>kas  \n X '), 'Lubkas X'); assert.equal(nameSauber('Jörg Weiß'), 'Jörg Weiß'); assert.equal(nameSauber('abcdefghijklmnop').length, N.nameLang); for (const v of [null, 3, {}, []]) assert.equal(nameSauber(v), '');
  assert.equal(nameSauber('\u3164\u202E\u200B'), '', 'nichts Unsichtbares'); assert.equal(nameSauber('аnna'), 'nna', 'kein kyrillisches a, das wie eins von uns aussieht'); assert.equal(nameSauber('Jo\u0308rg Ş'), 'Jörg Ş'); assert.equal(nameSauber('aaaaaaaaa\u{1D400}b'), 'aaaaaaaaab', 'kein halbes Zeichen');
});

test('Raum: Wer mit Textnachrichten flutet, fliegt raus, schnelles Figurwechseln geht, Eingaben zählen dafür nicht', () => {
  const r = new MatchRaum(1, 0), l = [0, 1].map(leitung), a = r.rein(hallo(0), l[0], 0), b = r.rein(hallo(1), l[1], 0);
  for (let i = 0; i < N.texteJeSek; i++) r.nachricht(a, JSON.stringify({ art: 'figur', figur: i % 2 ? 'mose' : 'jakob' }), i);
  assert.equal(l[0].d.zu, null); r.nachricht(a, '{"art":"ping","n":1}', 30); assert.equal(l[0].d.zu, N.zu.zuViel);
  for (let s = 1; s < 5; s++) for (let i = 0; i < N.texteJeSek; i++) r.nachricht(b, '{"art":"ping","n":1}', s * 1000 + i);
  assert.equal(l[1].d.zu, null, 'jede Sekunde neu');
});

test('Raum: Plätze, falsche Version, voller Raum, zweites Fenster, Verlassen', () => {
  const r = new MatchRaum(1, 0), l = [0, 1, 2, 3, 4].map(leitung);
  assert.equal(r.rein(hallo(0, { v: VERSION + 1 }), l[4], 0), null); assert.equal(l[4].d.zu, N.zu.version);
  for (const k of [null, {}, { v: VERSION }, hallo(0, { schluessel: '../x' })]) assert.equal(r.rein(k, l[4], 0), null);
  const s = [0, 1, 2, 3].map((i) => r.rein(hallo(i), l[i], 0)); assert.ok(s.every(Boolean));
  assert.equal(r.rein(hallo(9), l[4], 0), null); assert.equal(l[4].d.zu, N.zu.voll);
  assert.deepEqual([lage(l[2]).du, lage(l[2]).wirt, lage(l[2]).sitze.length], [2, 0, 4]);
  const neu = leitung(); r.rein(hallo(1), neu, 5); assert.equal(l[1].d.zu, N.zu.ersetzt); assert.equal(r.sitze.length, 4);
  r.raus(s[1], l[1], 6); assert.ok(r.sitze[1].draht, 'das alte Fenster nimmt dem neuen den Platz nicht weg');
  r.nachricht(s[0], '{"art":"raus"}', 10); assert.equal(r.sitze.length, 3); assert.equal(lage(neu).wirt, 0); assert.equal(lage(neu).du, 0, 'der Nächste startet');
  assert.ok(r.sitze.every((x) => !JSON.stringify(lage(neu)).includes(x.schluessel)), 'Schlüssel verrät der Server keinem');
});

test('Raum: starten darf nur, wer ihn hat; Bots füllen auf; wer später kommt, übernimmt einen Bot', () => {
  const r = new MatchRaum(3, 0), a = leitung(), b = leitung(), c = leitung(), sa = r.rein(hallo(0), a, 0), sb = r.rein(hallo(1), b, 0);
  r.nachricht(sb, '{"art":"los"}', 5); assert.equal(r.zustand, 'warten');
  r.nachricht(sb, '{"art":"figur","figur":"isaak"}', 6); r.nachricht(sb, '{"art":"figur","figur":"__proto__"}', 6); assert.equal(sb.figur, 'isaak');
  r.nachricht(sa, '{"art":"los"}', 10); assert.equal(r.zustand, 'laeuft');
  const { runde } = lage(b); assert.equal(runde.plaetze.length, 4); assert.deepEqual(runde.plaetze.map((p) => p.bot === undefined), [true, true, false, false]); assert.equal(new Set(runde.plaetze.map((p) => p.figur)).size, 4, 'Bots nehmen Figuren, die noch keiner hat');
  for (let t = 10; t < 5000; t += 20) r.takt(t);
  const sc = r.rein(hallo(2, { figur: 'mose' }), c, 5000); assert.ok(sc); assert.equal(lage(c).du, 2); assert.equal(lage(c).runde.plaetze[2].name, 'Spieler2'); assert.equal(lage(c).runde.plaetze[2].figur, runde.plaetze[2].figur);
});

test('Raum: leben nur noch Bots, darf man die Runde beenden, vorher nicht; wer kurz weg ist, zählt noch als Mensch', () => {
  const r = new MatchRaum(3, 0), a = leitung(), b = leitung(), sa = r.rein(hallo(0), a, 0); let sb = r.rein(hallo(1), b, 0); r.nachricht(sa, '{"art":"los"}', 0);
  let t = 0; for (const p of r.z.p) p.schutz = 1e6; // keiner fällt von selbst
  const bis = (ziel) => { for (; t < ziel; t += 33) { r.takt(t); for (const s of [sa, sb]) if (s.draht) s.gehoert = t; } }, beenden = (s) => r.nachricht(s, '{"art":"beenden"}', t);
  bis(5000); assert.equal(lage(a).runde.nurBots, false); beenden(sa); assert.equal(r.zustand, 'laeuft', 'beide leben noch');
  Object.assign(r.z.p[0], { leben: 0, platz: 4 }); bis(6000); beenden(sa); assert.equal(r.zustand, 'laeuft', 'der andere lebt noch');
  r.raus(sb, b, t); const weg = t; bis(weg + N.leerRundeMs - 500); assert.equal(lage(a).runde.nurBots, false, 'vielleicht kommt er gleich wieder');
  bis(weg + N.leerRundeMs + 500); assert.equal(lage(a).runde.nurBots, true);
  sb = r.rein(hallo(1), b, t); bis(t + 100); assert.equal(lage(a).runde.nurBots, false, 'er ist wieder da'); beenden(sa); assert.equal(r.zustand, 'laeuft');
  r.gehen(sb, t); bis(t + 100); assert.equal(lage(a).runde.nurBots, true, 'wer absichtlich geht, zählt sofort als Bot'); beenden(sa); assert.equal(r.zustand, 'warten');
});
test('Raum: Runde beenden liefert sofort ein ganzes Ergebnis, und die nächste Runde startet normal', () => {
  const r = new MatchRaum(8, 0), a = leitung(), sa = r.rein(hallo(0), a, 0); r.nachricht(sa, '{"art":"los"}', 0); let t = 0; for (; t < 6000; t += 33) { r.takt(t); sa.gehoert = t; }
  Object.assign(r.z.p[0], { leben: 0, platz: 4 }); for (; t < 6100; t += 33) r.takt(t); assert.equal(lage(a).runde.nurBots, true);
  r.nachricht(sa, '{"art":"beenden"}', t); const e = a.d.post.filter((m) => m.art === 'ende').at(-1);
  assert.equal(e.gleich, true); assert.equal(e.abbruch, false); assert.equal(e.plaetze[0].platz, 4); assert.deepEqual(e.plaetze.map((p) => p.platz).sort(), [1, 2, 3, 4]); assert.equal(lage(a).runde, null);
  r.nachricht(sa, '{"art":"beenden"}', t); assert.equal(r.zustand, 'warten'); r.nachricht(sa, '{"art":"los"}', t); assert.equal(r.zustand, 'laeuft'); assert.equal(lage(a).runde.nr, 2); assert.equal(lage(a).runde.nurBots, false);
});
test('Zurück in den Raum: gilt, solange der Platz frei gehalten wird, nicht nach „Verlassen“ und nicht bei verstellter Uhr', () => {
  const p = { code: 'ABCDEF', schluessel: 'x', seit: 1e6 };
  assert.equal(rueckwegCode(p, 1e6 + 1000), 'ABCDEF'); assert.equal(rueckwegCode(p, 1e6 + N.platzHaltenMs), null); assert.equal(rueckwegCode(p, 1e6 - 1), null);
  for (const x of [null, {}, { ...p, seit: 0 }, { ...p, seit: undefined }, { ...p, code: 5 }]) assert.equal(rueckwegCode(x, 1e9), null);
});
test('Raum: Müll und Fluten fliegen raus, der Raum läuft weiter', () => {
  const r = new MatchRaum(3, 0), a = leitung(), b = leitung(), c = leitung(), sa = r.rein(hallo(0), a, 0), sb = r.rein(hallo(1), b, 0), sc = r.rein(hallo(2), c, 0); r.los(0);
  for (const m of ['{', '7', 'null']) r.nachricht(sb, m, 5); assert.equal(b.d.zu, N.zu.kaputt);
  for (let k = 0; k <= N.nachrichtenJeSek; k++) r.nachricht(sc, new Uint8Array(eingabePacken(5, [LEER])), 20); assert.equal(c.d.zu, N.zu.zuViel);
  r.nachricht(sa, 'x'.repeat(N.laengeMax + 1), 30); assert.equal(a.d.zu, N.zu.zuViel);
  for (let t = 0; t < 3000; t += 20) r.takt(t); assert.equal(r.zustand, 'laeuft');
});

test('Raum: ist keiner mehr da, macht er zu; schläft er ein, sind die Plätze danach noch da', () => {
  const r = new MatchRaum(3, 0), a = leitung(), s = r.rein(hallo(0), a, 0); r.raus(s, a, 1000); assert.ok(r.takt(2000) > 0); assert.equal(r.takt(1000 + N.leerMs + 1), 0);
  const q = new MatchRaum(3, 0), b = leitung(); q.rein(hallo(0), b, 0); const w = MatchRaum.wecken(JSON.parse(JSON.stringify(q.merken())), 60e3), d = leitung(); w.rein(hallo(1), leitung(), 60e3); w.rein(hallo(0), d, 61e3); assert.equal(lage(d).du, 0); assert.equal(lage(d).wirt, 0);
  const v = new MatchRaum(3, 0), e = leitung(), se = v.rein(hallo(0), e, 0); v.los(0); v.raus(se, e, 500); let t = 500; while (v.zustand === 'laeuft') { v.takt(t); t += 33; } assert.ok(t < 500 + N.leerRundeMs + 200, 'eine Runde ohne Zuschauer läuft nicht ewig');
  const f = leitung(); assert.ok(v.rein(hallo(0), f, t + 60e3), 'der Raum ist danach noch da'); assert.ok(!f.d.post.some((m) => m.art === 'ende'), 'abgebrochen: kein Ergebnis');
  v.raus(v.sitze[0], v.sitze[0].draht, t + 60e3); let u = t + 60e3; while (v.takt(u)) u += 1000; assert.ok(u < t + 60e3 + N.leerMs + 2000, 'irgendwann ist er zu');
});

test('Vorausrechnen: allein gerechnet kommt genau dasselbe heraus wie auf dem Server, solange keiner stört', () => {
  const z = matchNeu(11, matchBesetzung('jakob')), y = matchNeu(11, matchBesetzung('jakob'));
  for (let t = 1; t < 240; t++) {
    const e = { ...matchBot(z, 0, 0.7), feuer: t % 50 === 0 ? 1 : 0, spezial: 0 }; matchSchritt(z, [e, LEER, LEER, LEER]); y.t = t; alleinSchritt(y, 0, e);
    for (const k of ['x', 'y', 'vorrat', 'laden', 'pause', 'blick', 'lauf']) assert.equal(y.p[0][k], z.p[0][k], `${k} im Schritt ${t}`);
  }
});

// Vier Handys und ein Server in virtueller Zeit. netz(i, t) = Verzögerung in ms oder null (weg)
function spielen({ saat = 9, netz = () => 30, bis = 200e3, je = () => {}, koennen = 0.5, fps = 60, da = () => true }) {
  const raum = new MatchRaum(saat, 0), h = []; let t = 0;
  for (let i = 0; i < 4; i++) {
    const x = { i, alle: h, g: null, runter: [], hoch: [], sitz: null, weg: false };
    x.verbinden = () => { x.runter = []; x.hoch = []; x.draht = { senden: (m) => { if (!x.weg) x.runter.push([Math.max(t + netz(i, t), x.runter.at(-1)?.[0] || 0), typeof m === 'string' ? m : m.slice()]); }, zu() {} }; x.sitz = raum.rein(hallo(i), x.draht, t); };
    x.trennen = () => { x.weg = true; raum.raus(x.sitz, x.draht, t); x.g?.unterbrochen(t); };
    x.wieder = () => { x.weg = false; x.verbinden(); };
    x.verbinden(); h.push(x);
  }
  raum.los(0); let next = 0, z = raum.z;
  for (; t < bis; t += 1000 / fps) {
    while (next <= t && raum.zustand === 'laeuft') next += raum.takt(next);
    if (raum.zustand !== 'laeuft') bis = Math.min(bis, t + 1000); // noch zu Ende ansehen
    for (const x of h) {
      if (x.weg) continue;
      while (x.hoch.length && x.hoch[0][0] <= t) raum.nachricht(x.sitz, x.hoch.shift()[1], t);
      while (x.runter.length && x.runter[0][0] <= t) { const m = x.runter.shift()[1]; if (typeof m === 'string') continue; if (!x.g) { x.g = gastNeu(x.i, raum.plaetze, (b) => { if (!x.weg) x.hoch.push([t + netz(x.i, t), b]); }); x.g.z.saat = saat + x.i * 999; } x.g.bild(m, t); }
      if (x.g && da(x.i, t)) x.g.schritt(1000 / fps, (y) => matchBot(y, 0, koennen), t, undefined, (y) => je(x, y, t, raum));
    }
  }
  return { raum, h, z };
}

test('ganze Runde über ein gutes Netz: läuft zu Ende, nichts ruckelt, kein Schuss geht verloren', () => {
  const tote = [new Set(), new Set(), new Set(), new Set()]; let ende = 0;
  const { h, z } = spielen({ je: (x, y) => { for (const e of y.ereignisse) { if (e.art === 'ko') tote[x.i].add(e.i); if (e.art === 'ende') ende++; } } });
  assert.ok(z.ende); const sieger = z.p.findIndex((p) => p.platz === 1);
  for (const x of h) {
    const k = [...x.g.stat.korrektur].sort((a, b) => a - b); assert.ok(k[Math.floor(k.length * 0.99)] < 0.05, 'vorausgerechnet wie auf dem Server'); assert.equal(x.g.stat.spruenge, 0); assert.ok(x.g.stat.abgelehnt <= 1);
    assert.equal(x.g.z.p[0].art, z.p[x.i].art, 'du bist immer Figur 0'); assert.equal(x.g.z.p[0].platz || 1, z.p[x.i].platz); assert.ok([...x.g.stat.verzug].sort((a, b) => a - b)[x.g.stat.verzug.length >> 1] < 8);
  }
  assert.ok(sieger >= 0 && ende >= 1);
});

test('wer im Busch sitzt, taucht auf keinem anderen Handy auf', () => {
  let geprueft = 0;
  spielen({ saat: 21, bis: 60e3, je: (x, y) => { y.p.forEach((p, k) => { if (k && p.verdeckt) { geprueft++; assert.ok(!sieht(y, 0, k)); assert.equal(p.leben, 0); } }); } });
  assert.ok(geprueft > 200);
});

test('Funkloch mitten in der Runde: ein Bot vertritt, danach spielt man ohne Sprünge weiter', () => {
  const aus = 12e3, ein = 17e3, nach = []; let bot = false;
  const { h, raum } = spielen({ saat: 4, bis: 40e3, koennen: 0.1, je: (x, y, t, r) => {
    if (x.i === 1) { const q = x.alle[0]; if (t > aus && t < ein && !q.weg) q.trennen(); if (t > ein && q.weg) q.wieder(); if (q.weg && t > aus + N.vertretungMs + 200 && r.z?.hirn[0]) bot = true; }
    if (x.i === 0 && t > ein + 1500) nach.push(x.g.stat.korrektur.at(-1) || 0);
  } });
  assert.ok(h[0].g.stat.bilder > 0); assert.ok(raum.zustand !== 'zu');
  assert.ok(bot, 'Bot hat gespielt'); nach.sort((p, q) => p - q); assert.ok(nach.length > 300); assert.ok(nach[Math.floor(nach.length * 0.98)] < 0.1, 'danach stimmt die Vorhersage wieder');
});

test('App 10 s im Hintergrund: danach geht es ohne Zeitraffer und mit richtiger Uhr weiter', () => {
  const nach = []; let zuSpaet = -1, weg = false;
  const { h, raum } = spielen({ saat: 8, bis: 34e3, koennen: 0.1, da: (i, t) => i !== 0 || t < 10e3 || t > 20e3, je: (x, y, t, r) => { if (x.i === 0) { weg = false; if (t > 22e3) { nach.push(x.g.stat.korrektur.at(-1) || 0); if (zuSpaet < 0) zuSpaet = r.zaehl.zuSpaet; } } else if (t > 19.95e3 && t <= 20e3 && !weg) { weg = true; } } });
  assert.ok(h[0].g.tick - raum.t < 12 && h[0].g.tick - raum.t > 0, 'Uhr geht wieder richtig: ' + (h[0].g.tick - raum.t)); nach.sort((p, q) => p - q); assert.ok(nach[Math.floor(nach.length * 0.98)] < 0.1); assert.ok(raum.zaehl.zuSpaet - zuSpaet < 5);
});

test('ein Schuss, der zu spät ankommt, fliegt trotzdem', () => {
  const r = new MatchRaum(3, 0), a = leitung(), s = r.rein(hallo(1), a, 0); r.los(0); let t = 0; while (r.t < 60) { t += r.takt(t); if (r.t > 0) r.nachricht(s, eingabePacken(r.t + 1, [LEER]), t); } const vorher = r.z.p[0].vorrat;
  r.nachricht(s, eingabePacken(r.t - 6, [{ ...LEER, feuer: 1, ziel: 10 }]), t); while (r.t < 63) t += r.takt(t); assert.equal(r.z.p[0].vorrat, vorher - 1);
  r.nachricht(s, eingabePacken(r.t - N.nachholTicks - 5, [{ ...LEER, feuer: 1 }]), t); while (r.t < 66) t += r.takt(t); assert.equal(r.z.p[0].vorrat, vorher - 1, 'uralte zählen nicht mehr');
});

test('wer genau beim Rundenende kein Netz hat, bekommt das Ergebnis beim Wiederkommen', () => {
  const r = new MatchRaum(5, 0), a = leitung(), b = leitung(), c = leitung(); r.rein(hallo(0), a, 0); const sb = r.rein(hallo(1), b, 0); r.los(0); let t = 0; while (r.t < 60) t += r.takt(t);
  r.raus(sb, b, t); while (r.zustand === 'laeuft') t += r.takt(t); assert.ok(!b.d.post.some((m) => m.art === 'ende'));
  r.rein(hallo(1), c, t); const e = c.d.post.find((m) => m.art === 'ende'); assert.equal(e.nr, 1); assert.deepEqual(e, a.d.post.find((m) => m.art === 'ende')); assert.ok(c.d.post.indexOf(e) < c.d.post.indexOf(lage(c)), 'erst das Ergebnis, dann die Lage');
});

test('Eröffner in einer anderen App, Leitung noch offen: gilt als weg, der Nächste darf starten; meldet er sich, ist er wieder dran', () => {
  const r = new MatchRaum(5, 0), a = leitung(), b = leitung(), sa = r.rein(hallo(0), a, 0), sb = r.rein(hallo(1), b, 0), ping = (s, t) => r.nachricht(s, '{"art":"ping","n":1,"ms":20}', t);
  let t = 0; for (; t < 12e3; t += 1000) { if (t % 2000 === 0) ping(sb, t); r.takt(t); }
  assert.equal(lage(b).wirt, 1); assert.equal(lage(b).sitze[0].da, false); ping(sa, t); assert.equal(lage(b).wirt, 0); assert.equal(lage(b).sitze[0].da, true);
  for (; t < 12e3 + N.platzHaltenMs + 5000; t += 1000) { if (t % 2000 === 0) ping(sb, t); r.takt(t); } assert.equal(a.d.zu, N.zu.stumm); assert.equal(r.sitze.length, 1); assert.equal(lage(b).du, 0);
});

test('Raum voll: wer gegangen oder am längsten weg ist, gibt seinen Platz ab, auch mitten in der Runde', () => {
  const r = new MatchRaum(5, 0), l = [0, 1, 2, 3, 4, 5, 6].map(leitung), s = [0, 1, 2, 3].map((i) => r.rein(hallo(i), l[i], 0));
  r.raus(s[2], l[2], 1000); assert.equal(r.rein(hallo(4), l[4], 30e3), null, 'verschickt gerade den Link'); assert.equal(r.rein(hallo(4, { name: 'Spieler2' }), l[4], 3000), null, 'gerade erst weg'); const z = MatchRaum.wecken(JSON.parse(JSON.stringify(r.merken())), 0); assert.ok(z.rein(hallo(4, { name: 'Spieler2' }), leitung(), 9000), 'derselbe Name: zweiter Browser');
  for (const i of [0, 1, 3]) r.nachricht(s[i], '{"art":"ping","n":1}', 65e3); assert.ok(r.rein(hallo(4), l[4], 65e3)); assert.equal(r.sitze.length, 4); assert.equal(lage(l[4]).du, 2);
  r.los(66e3); const figur = r.plaetze[1].figur; r.gehen(s[1], 66500); assert.ok(r.rein(hallo(5), l[5], 66600)); assert.equal(lage(l[5]).du, 1); assert.deepEqual(r.plaetze[1], { name: 'Spieler5', figur }); assert.equal(r.rein(hallo(6), l[6], 67e3), null, 'sonst sind alle da');
});

test('Handy hängt kurz: Die Figur reagiert gleich danach wieder, die Uhr stellt sich nicht an alten Bildern', () => {
  for (const weg of [20, 45, 90]) for (const lang of [400, 1000]) {
    const r = new MatchRaum(99, 0), hoch = [], runter = []; let t = 0, g = null, naechst = 0, bild = 0, vor = 0, steht = 0;
    const s = r.rein(hallo(0), { senden: (m) => { if (typeof m !== 'string') runter.push([t + weg, m.slice()]); }, zu() {} }, 0); r.los(0);
    for (; t < 14e3; t++) {
      if (t >= naechst) { naechst = t + r.takt(t); r.z.p.forEach((p, i) => { p.leben = 3; p.schutz = 1e9; if (i) { p.x = 2 + i; p.y = 2; } }); if (t > 10e3 + lang && !r.z.p[0].lauf) steht++; }
      while (hoch.length && hoch[0][0] <= t) r.nachricht(s, hoch.shift()[1], t);
      if (t >= 10e3 && t < 10e3 + lang) continue;
      while (runter.length && runter[0][0] <= t) { const m = runter.shift()[1]; g = g || gastNeu(0, r.plaetze, (b) => hoch.push([t + weg, b])); g.bild(m, t); }
      if (g && t >= bild) { bild = t + 16; g.schritt(t - vor, () => ({ ...LEER, lauf: 7, richtung: Math.floor(t / 1500) % 2 ? 64 : 192 }), t); vor = t; }
    }
    assert.ok(steht / 30 < 0.7, `Weg ${weg} ms, Hänger ${lang} ms: steht danach ${steht / 30} s`);
  }
});

test('Server startet mitten in der Runde neu: Plätze sind noch da und die nächste Runde hat eine neue Nummer', () => {
  const r = new MatchRaum(5, 0), a = leitung(), b = leitung(); r.rein(hallo(0), a, 0); r.neu = false; r.los(0); assert.ok(r.neu, 'beim Start wird gemerkt'); const m = JSON.parse(JSON.stringify(r.merken()));
  const w = MatchRaum.wecken(m, 5000), s = w.rein(hallo(0), b, 5000); assert.equal(lage(b).zustand, 'warten'); w.nachricht(s, '{"art":"los"}', 5100); assert.equal(lage(b).runde.nr, r.runde + 1);
});

test('Revanche: die Uhr stimmt von Anfang an, der Countdown springt nicht', () => {
  const r = new MatchRaum(9, 0), l = leitung(), s = r.rein(hallo(0), l, 0), hoch = [], runter = []; let t = 0, g = null, naechst = 0, nr = 0; const ticks = [];
  l.senden = (m) => { runter.push([t + 45, typeof m === 'string' ? m : m.slice()]); }; r.los(0);
  for (; t < 300e3 && ticks.length < 200; t += 1000 / 60) {
    while (naechst <= t) naechst += r.takt(naechst) || 1000;
    if (r.zustand === 'warten' && r.runde === 1) { r.los(t); naechst = t; }
    while (hoch.length && hoch[0][0] <= t) r.nachricht(s, hoch.shift()[1], t);
    while (runter.length && runter[0][0] <= t) { const m = runter.shift()[1]; if (typeof m === 'string') { const j = JSON.parse(m); if (j.runde && j.runde.nr !== nr) { nr = j.runde.nr; g = gastNeu(0, j.runde.plaetze, (b) => hoch.push([t + 45, b])); } } else g?.bild(m, t); }
    if (g) { g.schritt(1000 / 60, (y) => matchBot(y, 0, 0.5), t); if (nr === 2 && g.tick !== null) ticks.push(g.tick - r.t); }
  }
  assert.ok(ticks.length === 200); assert.ok(Math.max(...ticks) - Math.min(...ticks) < 8, `Uhr schwankt um ${Math.max(...ticks) - Math.min(...ticks)} Schritte`); assert.ok(Math.min(...ticks) > -4);
});

test('derselbe Raum rechnet zweimal genau dasselbe', () => {
  const lauf = () => { const r = new MatchRaum(77, 0), a = leitung(); r.rein(hallo(0), a, 0); r.los(0); let t = 0; while (r.t < 900 && r.zustand === 'laeuft') t += r.takt(t); return r.z ? matchSumme(r.z) : 'ende'; };
  assert.equal(lauf(), lauf());
});

test('VERSION passt zu den Regeln (sonst: npm run dateien), und Texte oder Aussehen zählen nicht mit', () => {
  assert.equal(VERSION, matchVersion()); assert.ok(moduleVon('js/logik/matchraum.js', 'js/logik/matchgast.js').every((d) => d.includes('match') || d === 'js/logik/ablage.js'));
});

test('Idle Church darf mit dem Spielserver reden, und die Seite für Eingeladene hat keinen Zugang zur Datenbank', () => {
  const darf = lies('index.html').match(/connect-src ([^;]+);/)[1].split(' '); assert.ok(darf.includes(N.server) && darf.includes(N.server.replace('https', 'wss')));
  assert.ok(lies('server/match/wrangler.jsonc').includes(`"pattern": "${new URL(N.server).host}"`)); for (const s of N.seiten) assert.equal(new URL(s).origin, s);
  assert.match(lies('server/match/bauen.mjs'), /sb_publishable/); assert.match(TEXTE.match.freunde.teilenText('ABC234'), /ABC234/);
  for (const k of Object.keys(N.zu)) if (!['kaputt', 'zuViel', 'stumm', 'wechsel', 'gleich'].includes(k)) assert.ok(TEXTE.match.freunde.zu[k], k);
  assert.ok(!lies('server/match/worker.mjs').includes('console.'), 'der Server schreibt nichts mit');
});

test('Bremse: ein Anschluss zählt als einer, auch mit immer neuen IPv6-Adressen, und ohne Bremse läuft das Spiel weiter', async () => {
  assert.equal(anschluss('203.0.113.7'), '203.0.113.7'); assert.equal(anschluss('::ffff:203.0.113.7'), '203.0.113.7'); assert.equal(anschluss(null), 'unbekannt');
  assert.equal(anschluss('2001:db8:1:2:aaaa::1'), anschluss('2001:0db8:0001:0002:ffff:1:2:3')); assert.notEqual(anschluss('2001:db8:1:2::1'), anschluss('2001:db8:1:3::1')); assert.equal(anschluss('2001:db8::1'), '2001:db8:0:0');
  const anfrage = { headers: new Headers({ 'CF-Connecting-IP': '203.0.113.7' }) }; let schluessel = null;
  assert.equal(await zuOft({ limit: async (o) => { schluessel = o.key; return { success: false }; } }, anfrage), true); assert.equal(schluessel, '203.0.113.7');
  assert.equal(await zuOft({ limit: async () => ({ success: true }) }, anfrage), false); assert.equal(await zuOft(undefined, anfrage), false); assert.equal(await zuOft({ limit: async () => { throw new Error(); } }, anfrage), false);
  const w = lies('server/match/wrangler.jsonc'), s = lies('server/match/worker.mjs'); for (const n of ['BREMSE_NEU', 'BREMSE_RAUM']) assert.ok(w.includes(`"name": "${n}"`) && s.includes('env.' + n), n);
  assert.ok(TEXTE.match.freunde.zu.bremse);
});
