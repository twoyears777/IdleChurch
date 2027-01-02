// Tests für die Seite „Rechtliches“ (ab 0.85.0): Texte vollständig, Anzeige maskiert, Service Worker lässt die Seite durch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXTE_RECHTLICHES } from '../js/inhalte/texte/rechtliches.js';
import { rechtlichesHtml } from '../js/ansicht/rechtliches.js';

test('Rechtliches: Impressum, Datenschutz und AGB vorhanden', () => {
  assert.deepEqual(TEXTE_RECHTLICHES.abschnitte.map((a) => a.id), ['impressum', 'datenschutz', 'agb']);
  for (const a of TEXTE_RECHTLICHES.abschnitte) assert.ok(a.bloecke.length > 3, a.id);
});

test('Rechtliches: Seite wird gebaut, Text wird maskiert', () => {
  const html = rechtlichesHtml({ ...TEXTE_RECHTLICHES, abschnitte: [{ id: 'x', titel: '<b>', bloecke: [{ p: 'a\nb' }, { liste: ['c'] }, { h: 'd' }] }] });
  assert.ok(html.includes('&lt;b&gt;') && html.includes('a<br>b') && html.includes('<li>c</li>') && html.includes('<h3>d</h3>'));
  assert.ok(rechtlichesHtml().includes('id="datenschutz"'));
  assert.ok(rechtlichesHtml({ ...TEXTE_RECHTLICHES, abschnitte: [{ id: 'x', titel: 't', bloecke: [{ link: { text: 'L', url: 'https://a.de/"x' } }] }] })
    .includes('<a href="https://a.de/&quot;x" target="_blank" rel="noopener">L</a>'));
  assert.doesNotMatch(JSON.stringify(TEXTE_RECHTLICHES), /\[[A-ZÄÖÜ][a-zäöüß-]+[ \]]/, 'keine Platzhalter mehr');
});

test('Rechtliches: Service Worker liefert rechtliches/ aus dem Netz, nicht das Spiel', () => {
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /new URL\('rechtliches\/'/);
});

test('1.26.2: Datenschutz nennt alle Dienste, die das Spiel wirklich nutzt, und zählt lückenlos', () => {
  const bloecke = TEXTE_RECHTLICHES.abschnitte.find((a) => a.id === 'datenschutz').bloecke, text = JSON.stringify(bloecke);
  for (const dienst of ['Cloudflare, Inc.', 'GitHub, Inc.', 'Supabase, Inc.']) assert.ok(text.includes(dienst), dienst);
  assert.doesNotMatch(JSON.stringify(TEXTE_RECHTLICHES), /KI-Modell|Sprechende Charaktere/, 'ab 1.40.0: keine KI-Sprechblasen mehr');
  assert.equal(bloecke.filter((b) => /Anthropic/.test(b.p || '')).length, 1, 'ab 1.45.0: KI nur beim Feedback (Hiram)');
  const nummern = bloecke.filter((b) => b.h).map((b) => parseInt(b.h, 10)); assert.deepEqual(nummern, nummern.map((_, i) => i + 1));
  assert.match(text, /Testphase DESERT: Zu jedem Match[^"]*Raum, Spielversion[^"]*nach 90 Tagen/, 'ab 1.28.0: Match-Daten sind erklärt');
  assert.doesNotMatch(JSON.stringify(TEXTE_RECHTLICHES), /Wüstenrunde/, 'heißt seit 1.27.0 DESERT');
});
