import { REGELN } from '../js/inhalte/regeln.js';
// Ab 0.22.0 (Skalierbarkeit): prüft das feste Muster für Ministries, Charaktere und den Event-Schalter.
// Schlägt fehl, wenn eine neue Datei vergessen wurde einzutragen oder ein Event auf fehlende Dateien zeigt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { ASSETS, EVENT, EVENT_BILDER, eventPfad } from '../design/assets.js';
import { aussehenFuer, mitarbeiterAussehen } from '../design/aussehen.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const WURZEL = new URL('..', import.meta.url).pathname;
const ids = (ordner) => readdirSync(join(WURZEL, ordner))
  .filter((n) => n.endsWith('.js') && n !== 'index.js' && !n.startsWith('_')).map((n) => n.slice(0, -3)).sort();

test('Jede Ministry-Datei ist in index.js eingetragen, id = Dateiname, keine doppelten ids', () => {
  const liste = MINISTRIES.map((m) => m.id);
  assert.deepEqual([...liste].sort(), ids('js/inhalte/ministries'));
  assert.equal(new Set(liste).size, liste.length);
});

test('Jede Charakter-Datei ist in index.js eingetragen, id = Dateiname, keine doppelten ids', () => {
  const liste = ALLE_CHARAKTERE.map((c) => c.id);
  assert.deepEqual([...liste].sort(), ids('js/inhalte/mitarbeiter'));
  assert.equal(new Set(liste).size, liste.length);
});

test('Ministry-Karten: höchstes Level zentral, Karten pro Level reichen, gültige Verweise', () => {
  const mIds = new Set(MINISTRIES.map((m) => m.id));
  // ab 0.35.1: höchstes Level zentral (REGELN.ministryMaxLevel), keine Level-Boni mehr in den Dateien
  for (const m of MINISTRIES) assert.equal(m.karte, undefined, `${m.id}: alter Eintrag karte.level`);
  assert.ok(REGELN.ministryMaxLevel >= 30);
  assert.ok(REGELN.kartenFuerLevel.length >= REGELN.ministryMaxLevel - 1, 'kartenFuerLevel reicht nicht bis zum höchsten Level');
  for (const c of ALLE_CHARAKTERE) {
    for (const ziel of [c.ministry, c.stehtBei, c.geschwindigkeitBonus?.ministry]) {
      if (ziel) assert.ok(mIds.has(ziel), `${c.id} verweist auf unbekanntes Ministry ${ziel}`);
    }
  }
});

test('Neues Ministry/neuer Charakter ohne Aussehen-Eintrag bekommt trotzdem seine Bilder', () => {
  assert.equal(aussehenFuer('test_neu').gebaeudeBild, ASSETS.ministry('test_neu').gebaeude);
  assert.ok(mitarbeiterAussehen('test_neu').figur.includes(ASSETS.mitarbeiterWelt('test_neu')));
});

test('Event-Schalter: Standard aus, nur eingetragene Dateien werden umgeleitet', () => {
  assert.equal(EVENT, null, 'EVENT muss vor dem Release wieder null sein, außer das Event ist gewollt live');
  const ev = { ordner: 'assets/events/test/', dateien: ['ui/segen.webp'] };
  assert.equal(eventPfad('assets/ui/segen.webp', ev), 'assets/events/test/ui/segen.webp');
  assert.equal(eventPfad('assets/ui/spenden.webp', ev), 'assets/ui/spenden.webp');
  assert.equal(eventPfad('assets/ui/segen.webp', undefined), 'assets/ui/segen.webp');
  assert.equal(ASSETS.symbole.segen, 'assets/ui/segen.webp');
});

test('Event-Schalter: alle eingetragenen Event-Dateien gibt es wirklich (und das Original auch)', () => {
  for (const [name, ev] of Object.entries(EVENT_BILDER)) {
    assert.ok(ev.ordner.startsWith('assets/events/') && ev.ordner.endsWith('/'), name);
    for (const d of ev.dateien) {
      assert.ok(existsSync(join(WURZEL, ev.ordner, d)), `${name}: ${ev.ordner}${d} fehlt`);
      assert.ok(existsSync(join(WURZEL, 'assets', d)), `${name}: assets/${d} gibt es nicht (Name falsch?)`);
    }
  }
});
