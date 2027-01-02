// Tests: Hiram, automatische Bugfixes (ab 1.45.0, Wunsch Lukas 02.01.2027)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verstoesse, naechsteVersion, MAX_ZEILEN } from '../werkzeuge/hiram/grenzen.mjs';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const d = (pfad, plus = 3, minus = 1, art = 'M') => ({ pfad, plus, minus, art });
const TEST = d('tests/hotfix-1-45-1.test.mjs', 12, 0, 'A');
const rest = [TEST, d('version.json', 1, 1), d('dateien.json', 2, 2), d('docs/HIRAM-LOG.md', 1, 0)];
const ok = (...x) => verstoesse([...x, ...rest], '1.45.0-2', '1.45.1-1');

test('Hiram: kleiner Fix in Ansicht, Design oder Texten darf live', () => {
  assert.deepEqual(ok(d('js/ansicht/karten.js'), d('design/elemente-01.css'), d('js/inhalte/texte/shop.js')), []);
});

test('Hiram: Spielstand, Konten, Zahlen, Server und die eigenen Regeln sind tabu', () => {
  for (const p of ['js/logik/speicher.js', 'js/logik/formeln.js', 'js/system/konto.js', 'js/inhalte/regeln.js', 'js/inhalte/texte/rechtliches.js', 'js/inhalte/texte/neuigkeiten.js',
    'sw.js', 'server/match/raum.mjs', 'werkzeuge/hiram/grenzen.mjs', 'werkzeuge/sql/x.sql', 'admin/js/haupt.js', 'CLAUDE.md', '.claude/skills/hiram/SKILL.md', '.github/workflows/tests.yml', 'package.json']) {
    assert.ok(ok(d('js/ansicht/karten.js'), d(p)).some((g) => g.includes(p)), p);
  }
});

test('Hiram: zu groß, ohne Test, alte Tests geändert, Dateien gelöscht, falsche Version → nicht live', () => {
  const a = d('js/ansicht/karten.js');
  assert.ok(ok(d('js/ansicht/karten.js', MAX_ZEILEN, 1)).length);
  assert.ok(ok(d('js/ansicht/bild.webp', NaN, NaN)).length);
  assert.ok(verstoesse([a, d('version.json')], '1.45.0-2', '1.45.1-1').some((g) => g.startsWith('Test')));
  assert.ok(ok(a, d('tests/kern.test.mjs', 1, 2)).length);
  assert.ok(ok(a, d('js/ansicht/shop.js', 0, 9, 'D')).length);
  assert.ok(verstoesse([a, ...rest], '1.45.0-2', '1.46.0-1').length);
  assert.ok(ok().length);
  assert.equal(naechsteVersion('1.45.9-3'), '1.45.10-1');
  assert.equal(naechsteVersion('quatsch'), '');
});

test('Hiram: Server-Grenzen (kein Zugriff ohne Schlüssel, keine Segen, Obergrenzen, Spielertext geht nie in den Wecker)', () => {
  const sql = lies('werkzeuge/sql/supabase-1.45.0-hiram.sql');
  // Über die API läuft safeupdate: ein update ohne where gibt Fehler 400 (Panel, 02.01.2027)
  for (const u of sql.match(/update public\.[^;]+;/g)) assert.match(u, /\swhere\s/, u);
  assert.match(sql, /v_admin is null then return json_build_object\('fehler', 'sitzung'\)/);
  assert.match(sql, /<> h\.schluessel_hash then return json_build_object\('fehler', 'schluessel'\)/);
  assert.match(sql, /insert into public\.idlechurch_meldungen \(konto_id, titel, text, knopf\) values/);
  assert.doesNotMatch(sql, /\bsegen\b\s*[,)=]/);
  assert.match(sql, /body := jsonb_build_object\('text', case when p_probe then 'probelauf' else 'neuer bug' end\)/);
  assert.match(sql, /revoke all on public\.idlechurch_hiram, public\.idlechurch_hiram_bugs, public\.idlechurch_hiram_log from anon, authenticated/);
  for (const f of ['hiram_offen()', 'hiram_wecken(boolean)']) assert.ok(sql.includes(`revoke all on function public.idlechurch_${f} from public, anon, authenticated;`));
  assert.doesNotMatch(sql + lies('werkzeuge/hiram/ruf.mjs') + lies('.claude/skills/hiram/SKILL.md'), /trig_[A-Za-z0-9]{20}|[0-9a-f]{64}/);
});
