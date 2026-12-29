// Tests: Update ohne Abbruch und Wartung im Match-Spiel (ab 1.30.0, Go Lukas 28.12.2026)
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { MATCH_NETZ as N } from '../js/inhalte/matchnetz.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { VERSION } from '../js/logik/matchpost.js';
import { MatchRaum } from '../js/logik/matchraum.js';
import { wartung } from '../server/match/wartung.mjs';

const lies = (d) => readFileSync(new URL('../' + d, import.meta.url), 'utf8');
const leitung = () => { const post = []; return { post, senden: (m) => { if (typeof m === 'string') post.push(JSON.parse(m)); }, zu() {} }; };
const lage = (l) => l.post.filter((m) => m.art === 'lage').at(-1);

// Echter Server-Code und echte Handy-Seite in künstlicher Zeit, mit Funklöchern, Updates mitten in der Runde und Wartung an/aus. Länger: siehe werkzeuge/match/netz/LIES-MICH.md
for (const saat of [3, 8]) test(`Updates mitten im Spiel: keine Runde bricht ab, danach läuft überall der neue Stand (Saat ${saat})`, async () => {
  const [fehler, text] = await new Promise((fertig) => { execFile(process.execPath, [new URL('../werkzeuge/match/netz/zufall.mjs', import.meta.url).pathname, String(saat), 'update', '6'], { timeout: 90e3 }, (f, aus) => fertig([f, aus])); });
  assert.equal(fehler, null, text); assert.match(text, /^alles OK/); assert.ok(Number(text.match(/selbst gewechselt (\d+)/)[1]) > 0, text);
});

// Fund beim Prüfen von 1.32.0: Laden zwei Handys nach einem Update im selben Moment neu, löste jedes den Wechsel aus
test('Zwei Handys klopfen gleichzeitig mit neuem Stand an: Der Raum wechselt einmal, und danach geht es wieder', async () => {
  const js = `import { W, server, handy, warte, DO, SRV, update } from './werkzeuge/match/netz/welt.mjs';
    await server(); const h = await handy(0, {}); h.f.start(); h.tun('oeffnen'); await warte(400); const code = h.code(), alt = DO.inst.get(code);
    await update(false); const zwei = Promise.all([alt.wechseln('v2'), alt.wechseln('v2')]); await warte(1000); await zwei; const einmal = SRV.wechsel;
    await warte(8000); console.log(JSON.stringify({ einmal, spaeter: SRV.wechsel, stand: DO.inst.get(code)?.env.STAND.id, neu: DO.inst.get(code) !== alt })); process.exit(0);`;
  const [fehler, text, err] = await new Promise((fertig) => { execFile(process.execPath, ['--input-type=module', '-e', js], { cwd: new URL('..', import.meta.url).pathname, timeout: 60e3 }, (f, aus, e) => fertig([f, aus, e])); });
  assert.equal(fehler, null, err); assert.deepEqual(JSON.parse(text), { einmal: 1, spaeter: 1, stand: 'v2', neu: true });
});

test('Wartung im Raum: Laufendes geht zu Ende, Neues startet nicht, danach geht es normal weiter', () => {
  const r = new MatchRaum(5, 0), l = leitung(), s = r.rein({ v: VERSION, schluessel: 'a'.repeat(20), name: 'Anna', figur: 'mose' }, l, 0), los = (t) => r.nachricht(s, '{"art":"los"}', t);
  assert.equal(lage(l).wartung, false); los(10); assert.equal(r.zustand, 'laeuft');
  r.wartungIst(true); assert.equal(r.zustand, 'laeuft'); assert.equal(lage(l).wartung, true); const vorher = l.post.length; r.wartungIst(true); assert.equal(l.post.length, vorher, 'nur Änderungen gehen raus');
  let t = 10; while (r.zustand === 'laeuft') t += r.takt(t); assert.ok(l.post.some((m) => m.art === 'ende' && !m.abbruch), 'Ergebnis kommt');
  los(t + 10); assert.equal(r.zustand, 'warten'); r.wartungIst(false); los(t + 20); assert.equal(r.zustand, 'laeuft');
});

test('Wartung: der Server liest den Schalter selbst, höchstens alle 15 s, und eine lahme Datenbank hält nichts an', async () => {
  const echt = globalThis.fetch; let antwort = { matchwartung: true }, fragen = 0; const adressen = new Set();
  globalThis.fetch = async (u) => { fragen++; adressen.add(String(u)); if (!antwort) throw new Error('weg'); return { ok: true, text: async () => JSON.stringify(antwort) }; };
  try {
    assert.equal(await wartung('https://db.test', 100e3), true); assert.equal(await wartung('https://db.test', 114e3), true); assert.equal(fragen, 1);
    antwort = null; assert.equal(await wartung('https://db.test', 116e3), true, 'Datenbank weg: der letzte Stand gilt'); antwort = []; assert.equal(await wartung('https://db.test', 132e3), true);
    antwort = { matchwartung: 'tester' }; assert.equal(await wartung('https://db.test', 148e3), false, '„Nur für Tester“ ist keine Wartung'); antwort = { match: true }; assert.equal(await wartung('https://db.test', 164e3), false);
    assert.deepEqual([...adressen], ['https://db.test/rest/v1/rpc/idlechurch_schalter_lesen']);
  } finally { globalThis.fetch = echt; }
});

test('Wartung und Update: Einstellungen, Texte und Schalter passen zusammen', () => {
  const w = lies('server/match/wrangler.jsonc'), s = lies('server/match/worker.mjs'), sql = lies('werkzeuge/sql/supabase-1.30.0-schalter-matchwartung.sql');
  assert.match(w, /"code_update_strategy": \{ "mode": "deferred", "max_delay": (\d+) \}/); assert.ok(Number(w.match(/"max_delay": (\d+)/)[1]) * 1000 > N.rundeMs * 2, 'eine Runde muss zu Ende gehen können'); assert.match(w, /"version_metadata": \{ "binding": "STAND" \}/); assert.match(s, /env\.STAND/);
  assert.equal(TEXTE.match.freunde.wartung, 'Server werden grade gewartet, probier es in wenigen Minuten nochmal', 'Lukas, wörtlich'); assert.equal(TEXTE.match.freunde.zu.wartung, TEXTE.match.freunde.wartung); assert.ok(TEXTE.match.freunde.gleich);
  assert.equal(SCHALTER.voreinstellung.matchwartung, false); assert.ok(sql.includes("('matchwartung', 'aus'") && sql.includes(TEXTE.match.freunde.wartung)); assert.ok(sql.match(/'(An: [^']*)'/)[1].length <= 300, 'passt ins Admin-Panel');
  assert.ok(!lies('server/match/bauen.mjs').includes('wartung.mjs'), 'die Gästeseite fragt die Datenbank nie');
});
