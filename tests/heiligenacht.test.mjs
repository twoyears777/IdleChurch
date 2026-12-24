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
import { sterneAlle, rittStarten } from '../js/logik/sternritt.js';
import { ASSETS } from '../design/assets.js';
import {
  heiligenachtErgaenzen, heiligenachtLaeuft, geschenkeStand, weiseStand, geschenkAuspacken, rittGeschafft, truheDazu,
  figurenDa, krippeKomplett, heiligenachtOffen, begruessungFaellig, begruesst, TRUHEN_ALLE, FIGUREN_ALLE,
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
  assert.deepEqual(d.heiligenacht, { geschenke: [], truhen: 0, weise: [], ritt: {}, begruesst: false });
  const k = { heiligenacht: { geschenke: ['tag1', 'quatsch', 'tag1'], truhen: 999, weise: 'x', ritt: { weiser1: 1e9, weiser2: 'x', quatsch: 3 }, begruesst: 1 } };
  heiligenachtErgaenzen(k);
  assert.deepEqual(k.heiligenacht, { geschenke: ['tag1'], truhen: TRUHEN_ALLE, weise: [], ritt: { weiser1: sterneAlle('weiser1') }, begruesst: false });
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

const ritt = (z, id, sterne = 5, jetzt = am(24), geschafft = true) => rittGeschafft(z, { ...rittStarten(id), sterne, geschafft }, jetzt);

test('Heilige Nacht: Etappe 1 ist sofort offen, Quest-Truhen öffnen die nächsten', () => {
  const z = spiel();
  assert.deepEqual(weiseStand(z).map((w) => [w.zustand, w.fehlen]), [['bereit', 0], ['unterwegs', 3], ['unterwegs', 6]]);
  const auf = [];
  for (let i = 0; i < TRUHEN_ALLE + 3; i++) { const w = truheDazu(z, am(24)); if (w) auf.push([i + 1, w]); }
  assert.deepEqual(auf, H.weise.filter((w) => w.truhen).map((w) => [w.truhen, w.id]));
  assert.equal(z.dauerhaft.heiligenacht.truhen, TRUHEN_ALLE);
  assert.ok(weiseStand(z).every((w) => w.zustand === 'bereit'));
  assert.equal(truheDazu(spiel(), Date.parse(H.ende)), null, 'nach dem Ende zählt nichts mehr');
});

test('Heilige Nacht: Etappe geschafft → Weiser kommt genau einmal an, Bestwert bleibt', () => {
  const z = spiel();
  assert.equal(ritt(z, 'weiser2'), null, 'Etappe noch zu');
  assert.equal(ritt(z, 'weiser1', 5, am(24), false), null, 'nicht geschafft');
  assert.equal(ritt(z, 'weiser1').neu, true);
  for (let i = 0; i < 3; i++) truheDazu(z, am(24));
  const vorher = z.dauerhaft.segen, r = ritt(z, 'weiser2');
  assert.ok(r.segen >= 10);
  assert.equal(z.dauerhaft.segen, vorher + r.segen);
  const nochmal = ritt(z, 'weiser2', sterneAlle('weiser2'));
  assert.deepEqual([nochmal.neu, nochmal.segen, nochmal.wertung], [false, 0, 3]);
  ritt(z, 'weiser2', 1);
  assert.equal(z.dauerhaft.heiligenacht.ritt.weiser2, sterneAlle('weiser2'));
  assert.deepEqual(z.dauerhaft.heiligenacht.weise, ['weiser1', 'weiser2']);
});

test('Heilige Nacht: erst die ganze Krippe schaltet den Profil-Hintergrund frei', () => {
  const z = spiel();
  const frei = () => hintergrundFrei('heiligenacht', gespielteEvents(z.dauerhaft));
  for (let i = 0; i < TRUHEN_ALLE; i++) truheDazu(z, am(26));
  assert.equal(heiligenachtOffen(z, am(26)), 6);
  for (const g of H.geschenke) geschenkAuspacken(z, g.id, am(26));
  ritt(z, 'weiser1', 5, am(26)); ritt(z, 'weiser2', 5, am(26));
  assert.equal(krippeKomplett(z), false);
  assert.equal(frei(), false);
  assert.equal(ritt(z, 'weiser3', 5, am(26)).komplett, true);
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
