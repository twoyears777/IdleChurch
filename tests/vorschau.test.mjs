// Tests für die Vorschaubilder der Sammlung (ab 1.17.2, Hotfix iPhone-Abstürze). Ausführen: npm test
// Zu jedem Kartenbild, das die Sammlung klein zeigt, muss eine aktuelle Kopie in assets/vorschau/ liegen (npm run vorschau).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { vorschauPfad, bildKlein, bild } from '../design/assets.js';
import { kartenBildCharakter, kartenBildMinistry } from '../design/aussehen.js';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
function alle(ordner) {
  return readdirSync(join(WURZEL, ordner)).flatMap((n) => {
    const p = `${ordner}/${n}`;
    return statSync(join(WURZEL, p)).isDirectory() ? alle(p) : [p];
  });
}
const quellen = alle('assets').filter((p) => !p.startsWith('assets/vorschau/') && vorschauPfad(p));
const stand = JSON.parse(readFileSync(join(WURZEL, 'werkzeuge/vorschau-stand.json'), 'utf8'));

test('Vorschau: nur Kartenbilder der Sammlung haben eine kleine Kopie', () => {
  assert.equal(vorschauPfad('assets/ministries/bibel/hintergrund.webp'), 'assets/vorschau/ministries/bibel/hintergrund.webp');
  assert.equal(vorschauPfad('assets/ministries/bibel/gebaeude-10.webp'), 'assets/vorschau/ministries/bibel/gebaeude-10.webp');
  assert.equal(vorschauPfad('assets/mitarbeiter/mose.webp'), 'assets/vorschau/mitarbeiter/mose.webp');
  assert.equal(vorschauPfad('assets/karten/hintergrund-selten.webp'), 'assets/vorschau/karten/hintergrund-selten.webp');
  for (const p of ['assets/mitarbeiter/jesus-fullart.webp', 'assets/mitarbeiter/welt/mose.webp', 'assets/ministries/bibel/nacht.webp',
    'assets/ministries/bibel/fullart.webp', 'assets/karten/charakter-selten.webp', 'assets/ui/juenger.webp', '', null]) {
    assert.equal(vorschauPfad(p), null, String(p));
  }
});

test('Vorschau: jede Quelle hat eine aktuelle Kopie (sonst: npm run vorschau, npm run dateien)', () => {
  assert.ok(quellen.length > 50, 'Quellen gefunden');
  for (const q of quellen) {
    assert.ok(existsSync(join(WURZEL, vorschauPfad(q))), `Vorschau fehlt: ${q}`);
    assert.equal(stand[q], createHash('sha256').update(readFileSync(join(WURZEL, q))).digest('hex').slice(0, 16), `Vorschau veraltet: ${q}`);
  }
  const kopien = alle('assets/vorschau').map((p) => p.replace('assets/vorschau/', 'assets/'));
  assert.deepEqual(kopien.filter((k) => !quellen.includes(k)), [], 'Kopien ohne Quelle');
});

test('Vorschau: bildKlein fällt auf das volle Bild und dann auf den Platzhalter zurück', () => {
  const html = bildKlein('assets/mitarbeiter/mose.webp', 'X', 'k');
  assert.match(html, /^<img class="asset k" src="assets\/vorschau\/mitarbeiter\/mose\.webp"/);
  assert.ok(html.includes('assets/mitarbeiter/mose.webp'), 'volles Bild als Ersatz');
  assert.equal(bildKlein('assets/ui/juenger.webp', 'X'), bild('assets/ui/juenger.webp', 'X'), 'ohne Vorschau unverändert');
  assert.equal(bildKlein('', 'X'), 'X');
});

test('Vorschau: Kartenbilder nur mit „klein“ verkleinert (Kartenansicht bleibt voll)', () => {
  assert.ok(!kartenBildCharakter('mose', 'bibel', 'gewoehnlich').includes('src="assets/vorschau/'));
  assert.ok(kartenBildCharakter('mose', 'bibel', 'gewoehnlich', true).includes('src="assets/vorschau/mitarbeiter/mose.webp"'));
  assert.ok(kartenBildMinistry('bibel', '', true).includes('src="assets/vorschau/ministries/bibel/hintergrund.webp"'));
  assert.ok(!kartenBildMinistry('bibel', '').includes('assets/vorschau/'));
});
