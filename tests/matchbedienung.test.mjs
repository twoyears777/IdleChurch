// Match-Spiel DESERT: Bedienung (ab 1.29.0) – Tipp-Sperre, Zurück-Taste, mehrere Finger, Knöpfe frei
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tippSperre } from '../js/logik/tippsperre.js';
import { MATCH_SPERRE, MATCH_BEDIENUNG } from '../design/match.js';
import { steuerungEinrichten } from '../js/system/matchsteuerung.js';

const lies = (d) => readFileSync(new URL('../' + d, import.meta.url), 'utf8');

test('Tipp-Sperre: Wer weiterhämmert, startet nichts aus Versehen; nach kurzer Ruhe zählt der erste Tipp; ewig hält sie nicht', () => {
  for (const [name, z] of Object.entries(MATCH_SPERRE)) {
    const s = tippSperre(z); assert.equal(s.haelt(5), false, 'ohne an() zählt jeder Tipp');
    s.an(1000); assert.equal(s.haelt(1100), true); assert.equal(s.haelt(1000 + z.erstMs + 1), false, name + ': danach frei');
    s.an(1000); let t = 1000; while (s.haelt(t)) t += 200; assert.equal(t >= 1000 + z.hoechstensMs && t < 1000 + z.hoechstensMs + 200, true, `${name}: alle 200 ms getippt, frei nach ${t - 1000} ms`);
    s.an(1000); s.haelt(1000 + z.erstMs - 10); assert.equal(s.haelt(1000 + z.erstMs + z.ruheMs), false, name + ': kurz gewartet'); s.an(1000); s.aus(); assert.equal(s.haelt(1001), false);
  }
});

// Bühne und Fenster nachgebaut: nur, was js/system/matchsteuerung.js braucht
function fenster() {
  const hoert = {}, ziel = { clientWidth: 800, addEventListener: (n, f) => { hoert['b' + n] = f; }, removeEventListener() {} };
  globalThis.window = { addEventListener: (n, f) => { (hoert[n] ||= []).push(f); }, removeEventListener() {} }; globalThis.innerWidth = 800;
  const e = (id, x, y, mehr) => ({ pointerId: id, pointerType: 'touch', clientX: x, clientY: y, target: { closest: () => null }, preventDefault() {}, ...mehr });
  return { ziel, ab: (id, x, y, m) => hoert.bpointerdown(e(id, x, y, m)), weg: (id, x, y) => hoert.pointerup.forEach((f) => f(e(id, x, y))), zieht: (id, x, y) => hoert.pointermove.forEach((f) => f(e(id, x, y))) };
}
test('volle Spezialfähigkeit antippen geht auch, während der Daumen noch zielt', () => {
  const f = fenster(), s = []; let voll = true;
  steuerungEinrichten(f.ziel, { gedreht: () => false, spezialMitte: () => [600, 200], spezialBereit: () => voll, beiSchuss: (x) => s.push(x), beiTaste() {} });
  f.ab(1, 700, 300); f.zieht(1, 700 + MATCH_BEDIENUNG.zielenAb + 20, 300); f.ab(2, 602, 201); f.weg(2, 602, 201);
  assert.deepEqual(s.map((x) => [x.spezial, x.tippen]), [[true, true]]); f.weg(1, 740, 300); assert.deepEqual(s.map((x) => [x.spezial, x.tippen]), [[true, true], [false, false]], 'der gezielte Schuss kommt danach noch');
  f.ab(3, 700, 300); f.ab(4, 500, 380); assert.equal(s.length, 2, 'daneben ist nichts'); f.weg(3, 700, 300); voll = false; f.ab(5, 600, 200); assert.equal(s.at(-1).spezial, true, 'noch nicht voll: der Knopf wackelt');
});

test('Zurück-Taste: Der Eintrag im Verlauf entsteht erst nach einer Berührung, bleiben hält ihn, gehen nicht', async () => {
  const hoert = {}, verlauf = []; globalThis.window = { addEventListener: (n, f) => { hoert[n] = f; } };
  Object.defineProperty(globalThis, 'history', { value: { state: null, pushState(s) { this.state = s; verlauf.push(s); }, replaceState(s) { this.state = s; } }, configurable: true, writable: true });
  const { zurueckTasteEinrichten } = await import('../js/system/zuruecktaste.js'); let bleiben = true, n = 0;
  zurueckTasteEinrichten(() => { n++; return bleiben; }); hoert.popstate(); assert.equal(n, 0); assert.equal(verlauf.length, 0);
  hoert.click(); hoert.pointerup(); assert.equal(verlauf.length, 1); hoert.popstate(); assert.deepEqual([n, verlauf.length], [1, 2], 'bleibt: gleich wieder ein Eintrag');
  bleiben = false; hoert.popstate(); assert.deepEqual([n, verlauf.length], [2, 2]); hoert.popstate(); assert.equal(n, 2, 'das nächste Zurück gehört dem Browser');
});

test('nichts liegt über den Knöpfen, und die Adresse des Raums bleibt im selben Verlaufseintrag', () => {
  assert.match(lies('design/elemente-17t-match.css'), /\.mt-held \{ pointer-events: none; \}/, 'der Schein hinter dem Sieger fing auf dem iPad Tipps ab');
  assert.match(lies('js/system/matchnetz.js'), /replaceState\(history\.state,/); assert.match(lies('js/ansicht/matchmenue.js'), /!f\.isPrimary/, 'Menüknöpfe gehen auch, wenn der andere Daumen noch aufliegt');
});
