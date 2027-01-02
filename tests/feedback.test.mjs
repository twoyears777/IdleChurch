// Tests: Feedback senden – Spiel und Server-Funktion passen zusammen (Hotfix 02.01.2027: Wünsche kamen seit 1.22.0 nicht an)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { feedbackSenden } from '../js/system/konto.js';

const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.43.0-feedback-wunsch.sql', import.meta.url), 'utf8');
const werte = sql.match(/function public\.idlechurch_feedback_senden\((.*)\)\nreturns/)[1].split(', ')
  .map((w) => ({ name: w.split(' ')[0], freiwillig: / default /.test(w) }));

for (const [art, geraet] of [['wunsch', ''], ['bug', 'Testgerät']]) {
  test(`Feedback: „${art}“ schickt genau die Werte, die der Server kennt`, async () => {
    const vorher = globalThis.fetch;
    let gesendet = null;
    globalThis.fetch = async (_, o) => { gesendet = JSON.parse(o.body); return new Response('{"ok":true}', { status: 200 }); };
    try { assert.deepEqual(await feedbackSenden('t', art, 'Text', '1.43.0', geraet), { ok: true }); } finally { globalThis.fetch = vorher; }
    const da = Object.keys(gesendet);
    for (const w of werte) assert.ok(w.freiwillig || da.includes(w.name), `${w.name} fehlt`);
    for (const n of da) assert.ok(werte.some((w) => w.name === n), `${n} kennt der Server nicht`);
  });
}
