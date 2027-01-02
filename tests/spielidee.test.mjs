// Tests: Ideen für Minispiele (ab 1.43.0, Wunsch Lukas 02.01.2027)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { spielideeHtml } from '../js/ansicht/spielidee.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Spielidee: Text von Lukas wörtlich', () => {
  assert.equal(TEXTE.spielidee.titel, 'Dein eigenes Mini-Spiel in IdleChurch!');
  assert.equal(TEXTE.spielidee.text, 'Schreibe uns deine Idee für ein Minispiel - wenn wir es übernehmen und es live geht bekommst du 500 (!) Segen!');
});

test('Spielidee: Server und Spiel nutzen dieselben Zahlen', () => {
  const sql = lies('werkzeuge/sql/supabase-1.43.0-spielideen.sql'), R = REGELN.spielidee;
  assert.match(sql, new RegExp(`char_length\\(v_text\\) > ${R.maxZeichen} `));
  assert.match(sql, new RegExp(`interval '24 hours'\\) >= ${R.proTag} then`));
  assert.match(sql, new RegExp(`'Juhu!', ${R.segen}\\);`));
  assert.match(sql, new RegExp(`Hier sind deine ${R.segen} Segen`));
});

test('Spielidee: Formular nur mit Konto, Häkchen für den Namen ist nicht vorausgewählt', () => {
  const mit = spielideeHtml({ angemeldet: true, status: 'bereit' }), ohne = spielideeHtml({ angemeldet: false, status: 'bereit' });
  assert.match(mit, /<textarea name="text" maxlength="1000"/);
  assert.match(mit, /type="checkbox" name="name">/);
  assert.match(mit, /data-spielidee-senden/);
  assert.doesNotMatch(ohne, /<textarea|data-spielidee-senden/);
  assert.match(ohne, /data-spielidee-konto/);
  assert.match(spielideeHtml({ angemeldet: true, status: 'sendet' }), /data-spielidee-senden disabled/);
  assert.ok(spielideeHtml({ angemeldet: true, status: 'zu_oft' }).includes(TEXTE.spielidee.zuOft));
});
