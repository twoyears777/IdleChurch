// Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0). Ausführen: npm test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { HEILIGENACHT as H } from '../js/inhalte/heiligenacht.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { gespielteEvents, hintergrundFrei } from '../js/logik/profilkarte.js';
import { HEILIGENACHT_SZENE } from '../design/heiligenacht.js';
import { ASSETS } from '../design/assets.js';
import {
  heiligenachtErgaenzen, heiligenachtLaeuft, geschenkeStand, weiseStand, geschenkAuspacken, weisenBegruessen, sternDazu,
  figurenDa, krippeKomplett, heiligenachtOffen, begruessungFaellig, begruesst, STERNE_ALLE, FIGUREN_ALLE,
} from '../js/logik/heiligenacht.js';

const am = (tag, std = 12) => Date.parse(`2026-12-${tag}T${String(std).padStart(2, '0')}:00:00+01:00`);
function spiel() {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
}
beforeEach(() => schalterSetzen({ heiligenacht: true }));

test('Heilige Nacht: läuft nur mit Schalter und vom 24.12., 0 Uhr, bis 26.12., 24 Uhr', () => {
  assert.equal(heiligenachtLaeuft(am(24, 0) - 1), false);
  assert.equal(heiligenachtLaeuft(am(24, 0)), true);
  assert.equal(heiligenachtLaeuft(am(26, 23)), true);
  assert.equal(heiligenachtLaeuft(Date.parse(H.ende)), false);
  schalterSetzen({});
  assert.equal(heiligenachtLaeuft(am(24)), false, 'Voreinstellung aus');
  assert.equal(geschenkAuspacken(spiel(), 'heiligabend', am(24)), null);
});

test('Heilige Nacht: alte und kaputte Spielstände', () => {
  const d = {};
  heiligenachtErgaenzen(d);
  assert.deepEqual(d.heiligenacht, { geschenke: [], sterne: 0, weise: [], begruesst: false });
  const k = { heiligenacht: { geschenke: ['tag1', 'quatsch', 'tag1'], sterne: 999, weise: 'x', begruesst: 1 } };
  heiligenachtErgaenzen(k);
  assert.deepEqual(k.heiligenacht, { geschenke: ['tag1'], sterne: STERNE_ALLE, weise: [], begruesst: false });
  assert.deepEqual(spiel().dauerhaft.heiligenacht.geschenke, []);
});

test('Heilige Nacht: jedes Geschenk ab seinem Tag, genau einmal; Verpasstes bleibt offen', () => {
  const z = spiel();
  assert.deepEqual(geschenkeStand(z, am(24)).map((g) => [g.zustand, g.tage]), [['bereit', 0], ['zu', 1], ['zu', 2]]);
  assert.equal(geschenkAuspacken(z, 'tag1', am(24)), null);
  const vorher = z.dauerhaft.segen;
  const r = geschenkAuspacken(z, 'heiligabend', am(24));
  assert.ok(r.segen >= H.geschenke[0].segen);
  assert.equal(z.dauerhaft.segen, vorher + r.segen);
  assert.equal(geschenkAuspacken(z, 'heiligabend', am(24)), null);
  assert.equal(z.dauerhaft.segen, vorher + r.segen);
  assert.deepEqual(geschenkeStand(spiel(), am(26)).map((g) => g.zustand), ['bereit', 'bereit', 'bereit']);
});

test('Heilige Nacht: Quest-Truhen bringen die Weisen, jeder wird einmal begrüßt', () => {
  const z = spiel();
  const angekommen = [];
  for (let i = 0; i < STERNE_ALLE + 3; i++) { const w = sternDazu(z, am(24)); if (w) angekommen.push([i + 1, w]); }
  assert.deepEqual(angekommen, H.weise.map((w) => [w.sterne, w.id]));
  assert.equal(z.dauerhaft.heiligenacht.sterne, STERNE_ALLE);
  assert.ok(weiseStand(z).every((w) => w.zustand === 'bereit'));
  assert.ok(weisenBegruessen(z, 'weiser1', am(24)));
  assert.equal(weisenBegruessen(z, 'weiser1', am(24)), null);
  assert.equal(weisenBegruessen(spiel(), 'weiser1', am(24)), null, 'noch unterwegs');
  assert.equal(sternDazu(spiel(), Date.parse(H.ende)), null, 'nach dem Ende keine Sterne');
});

test('Heilige Nacht: erst die ganze Krippe schaltet den Profil-Hintergrund frei', () => {
  const z = spiel();
  const frei = () => hintergrundFrei('heiligenacht', gespielteEvents(z.dauerhaft));
  for (let i = 0; i < STERNE_ALLE; i++) sternDazu(z, am(26));
  assert.equal(heiligenachtOffen(z, am(26)), 6);
  for (const g of H.geschenke) geschenkAuspacken(z, g.id, am(26));
  weisenBegruessen(z, 'weiser1', am(26)); weisenBegruessen(z, 'weiser2', am(26));
  assert.equal(krippeKomplett(z), false);
  assert.equal(frei(), false);
  assert.equal(weisenBegruessen(z, 'weiser3', am(26)).komplett, true);
  assert.equal(figurenDa(z).length, FIGUREN_ALLE);
  assert.equal(frei(), true);
  assert.equal(heiligenachtOffen(z, am(26)), 0);
});

test('Heilige Nacht: öffnet sich nur einmal von selbst', () => {
  const z = spiel();
  assert.equal(begruessungFaellig(z, am(24)), true);
  begruesst(z);
  assert.equal(begruessungFaellig(z, am(25)), false);
});

test('Heilige Nacht: jede Figur hat ihre Ebene, alle Bilder und Texte sind da', () => {
  const figuren = [...H.geschenke.flatMap((g) => g.figuren), ...H.weise.map((w) => w.id)];
  assert.deepEqual(Object.keys(HEILIGENACHT_SZENE.ebenen).sort(), [...figuren].sort());
  const bilder = ['hintergrund', 'stern', 'knopf', 'profil', ...figuren.map((f) => 'figur-' + f), ...H.weise.flatMap((w) => [w.id + '-klein', 'auftritt-' + w.id]),
    ...H.geschenke.flatMap((g) => [`paket-${g.paket}-unten`, `paket-${g.paket}-deckel`, `paket-${g.paket}-klein`, 'auftritt-' + g.auftritt])];
  for (const b of bilder) assert.ok(existsSync(new URL('../' + ASSETS.heiligenacht(b), import.meta.url)), b);
  for (const x of [...H.geschenke, ...H.weise]) assert.ok(TEXTE.heiligenacht.auftritt[x.id]?.titel, x.id);
});
