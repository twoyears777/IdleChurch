// Stabilitäts-/Performance-Check 1.21.0 (Go Lukas 22.12.2026): Wächter für die Funde aus dem Check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const lesen = (p) => readFileSync(fileURLToPath(new URL('../' + p, import.meta.url)), 'utf8');

test('1.21.0: der Event-Lauf hat den Absturz-Melder (auch Fehler aus der Schleife)', () => {
  const s = lesen('js/event.js');
  assert.match(s, /absturzEinrichten\(\{/);
  assert.match(s, /melden: \(fehler\) => absturz\.melden\(fehler, 'event'\)/);
  assert.match(s, /darf: \(\) => nutzungLaden\(\)\.an/, 'nur mit „Nutzungsdaten teilen“');
});

test('1.21.0: Himmelfahrt hängt bei einem Fehler im Bild ihre Hörer vom Dokument ab', () => {
  const s = lesen('js/ansicht/karten/himmelfahrt.js');
  assert.match(s, /catch \(fehler\) \{ aufraeumen\(\); throw fehler; \}/);
});

test('1.21.0: Event-Schleier und Schneefall sind unter Vollfenstern versteckt, nicht nur angehalten', () => {
  const s = lesen('design/elemente-15-animationen.css');
  const regel = s.match(/body\.fenster-auf\.welt-verdeckt:not\(\.fenster-zieht\)::before,[^{]*\{[^}]*\}/);
  assert.ok(regel, 'Regel fehlt');
  assert.match(regel[0], /::after/);
  assert.match(regel[0], /\.schneefall/);
  assert.match(regel[0], /visibility: hidden/);
});

test('1.21.0: 404.html liegt bei (idlechurch.de liefert sonst die Startseite für fehlende Dateien)', () => {
  assert.ok(existsSync(fileURLToPath(new URL('../404.html', import.meta.url))));
});

test('1.21.0: Gebäude-Messung gibt ihr Canvas frei, Nacht-Lichter messen nicht bei ruhender Welt', () => {
  assert.match(lesen('design/gebaeude.js'), /c\.width = c\.height = 0;/);
  assert.match(lesen('js/ansicht/welt/nacht.js'), /if \(!sofort && weltRuht\(\)\) return;/);
});

test('1.21.0: Rätsel-Worker hat eine Zeitgrenze, Sounds laden mit Zeitgrenze', () => {
  assert.match(lesen('js/system/raetselhelfer.js'), /setTimeout\(\(\) => \{ if \(fertig\(\)\) imHauptthread\(zustand\); \}, WORKER_LIMIT_MS\)/);
  const k = lesen('js/system/klang.js');
  assert.match(k, /try \{ ctx = new AC\(\); \} catch/);
  assert.match(k, /abbruch\.abort\(\), LADE_LIMIT_MS/);
});
