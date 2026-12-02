// Tests für 0.20.0 (Paket B): Seltenheit „Ultra Selten“, Bronze- und neue Silbertruhe, Ultra Selten beim Prestige,
// fünf neue Charaktere mit Geschwindigkeits-Bonus (Adam, Jona, Gideon, Ester, Elia). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRUHEN, KOLLEKTEN_KORB } from '../js/inhalte/truhen.js';
import { QUEST_TRUHE } from '../js/inhalte/quests.js';
import { charakterFuer, ALLE_CHARAKTERE, BESONDERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter, laden } from '../js/logik/speicher.js';
import { truhenKarten, selteneKarte, selteneKartenAusAllen } from '../js/logik/karten.js';
import { truheFuer, truheKaufen } from '../js/logik/truhen.js';
import { prestige, dauer, ertragSek, kartenStaerke, geschwindigkeitBonusFaktor, geschwindigkeitGesamt } from '../js/logik/spiel.js';
import { aktiveMinistries, aufPlatz } from '../js/logik/plaetze.js';
import { kartenSortieren, charakterAufFeld } from '../js/logik/sammlung.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const seltenheit = (k) => (k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id)?.seltenheit : charakterFuer(k.id)?.seltenheit) || 'gewoehnlich';
const naehe = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('Ultra Selten: neue Stufe über Sehr Selten, mit Text, Elia als erste Karte, sortiert ganz oben', () => {
  assert.deepEqual(REGELN.seltenheiten.slice(0, 4), ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten']); // ab 0.32.0 folgt „episch“
  assert.equal(TEXTE.seltenheit.ultraSelten, 'Ultra Selten');
  assert.equal(charakterFuer('elia').seltenheit, 'ultraSelten');
  const sortiert = kartenSortieren([
    { nr: 1, seltenheit: 'ultraSelten' }, { nr: 2, seltenheit: 'sehrSelten' }, { nr: 3 }, { nr: 4, seltenheit: 'selten' },
  ], 'seltenheit', 'ab');
  assert.deepEqual(sortiert.map((e) => e.nr), [1, 2, 4, 3]);
});

test('Truhen: Reihenfolge Holz, Eisen, Bronze, Silber; Bronze = bisherige Silbertruhe', () => {
  assert.deepEqual(TRUHEN.map((t) => t.id), ['holz', 'eisen', 'bronze', 'silber']);
  const bronze = truheFuer('bronze');
  assert.deepEqual(bronze, { id: 'bronze', preisSegen: 80, karten: 12, spendenChance: 0.5, spendenMinuten: 30, selteneChance: 0.12, sehrSelteneChance: 0.03 });
  const silber = truheFuer('silber');
  assert.equal(silber.preisSegen, 100);
  assert.equal(silber.karten, 15);
  assert.equal(silber.selteneChance, 0.2);
  assert.equal(silber.sehrSelteneChance, 0.07);
  assert.equal(silber.ultraSelteneChance, 0.02);
  assert.ok(silber.spendenMinuten >= bronze.spendenMinuten && silber.spendenChance >= bronze.spendenChance);
  assert.equal(TEXTE.shop.truhen.bronze.name, 'Bronzetruhe');
  assert.equal(TEXTE.shop.truhen.silber.name, 'Silbertruhe');
});

test('Silbertruhe: ein Wurf je Karte – unter 2 % Ultra, bis 9 % Sehr Selten, bis 29 % Selten, sonst gewöhnlich', () => {
  const z = neu();
  const s = truheFuer('silber');
  const ziehen = (w) => seltenheit(truhenKarten(z, 1, s.selteneChance, () => w, s.sehrSelteneChance, s.ultraSelteneChance)[0]);
  assert.equal(ziehen(0.01), 'ultraSelten');
  assert.equal(truhenKarten(z, 1, s.selteneChance, () => 0.01, s.sehrSelteneChance, s.ultraSelteneChance)[0].id, 'elia');
  assert.equal(ziehen(0.05), 'sehrSelten');
  assert.equal(ziehen(0.2), 'selten');
  assert.equal(ziehen(0.5), 'gewoehnlich');
  // Kauf: 100 Segen, 15 Karten
  z.dauerhaft.segen = 150;
  const r = truheKaufen(z, s, () => 0.5);
  assert.equal(z.dauerhaft.segen, 50);
  assert.equal(r.karten.reduce((n, k) => n + k.anzahl, 0), 15);
});

test('Ultra seltene Karten gibt es nur aus Silbertruhe und Prestige (nicht Eisen, Bronze, Korb, Quest-Truhe, Abraham)', () => {
  for (const t of [truheFuer('eisen'), truheFuer('bronze'), KOLLEKTEN_KORB, QUEST_TRUHE]) assert.ok(!t.ultraSelteneChance, t.id || 'quest');
  const z = neu();
  const b = truheFuer('bronze');
  const karten = truhenKarten(z, 3000, b.selteneChance, Math.random, b.sehrSelteneChance, b.ultraSelteneChance || 0);
  assert.ok(!karten.some((k) => seltenheit(k) === 'ultraSelten'));
  assert.ok(karten.some((k) => k.id === 'ester'), 'Ester kommt aus der Bronzetruhe');
  // Abraham bringt nur seltene Karten, nie Ester oder Elia
  assert.equal(charakterFuer('abraham').kartenSeltenheit, 'selten');
  const abraham = selteneKartenAusAllen(z, 500, Math.random, 'selten').map((k) => k.id);
  assert.ok(!abraham.includes('ester') && !abraham.includes('elia'));
  for (const id of ['adam', 'jona', 'gideon']) assert.ok(abraham.includes(id), id);
  assert.equal(selteneKarte(z, () => 0, 'ultraSelten').id, 'elia');
});

test('Prestige: 0,1 % je Karte auf Ultra Selten (Vorschlag Claude)', () => {
  assert.equal(REGELN.prestigeUltraSelteneChance, 0.001);
  const z = neu();
  for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
  const karten = prestige(z, MINISTRIES, () => 0.0005).karten;
  assert.ok(karten.length && karten.every((k) => k.id === 'elia'));
  assert.ok(z.dauerhaft.mitarbeiter.elia, 'Elia freigeschaltet');
});

test('Neue Charaktere: Seltenheit, Platz, Kartennummern 016–020', () => {
  const erwartet = { adam: ['selten', 'maennerchor'], jona: ['selten', 'pfadfinder'], gideon: ['selten', 'blasorchester'], ester: ['sehrSelten', undefined], elia: ['ultraSelten', 'pfadfinder'] };
  Object.entries(erwartet).forEach(([id, [stufe, bei]], i) => {
    const c = charakterFuer(id);
    assert.equal(c.seltenheit, stufe, id);
    assert.equal(c.stehtBei, bei, id);
    assert.ok(BESONDERE.includes(c), id);
    assert.equal(ALLE_CHARAKTERE.indexOf(c) + 1, 16 + i, id);
    assert.ok(TEXTE.charakter && c.name, id);
  });
  assert.ok(ALLE_CHARAKTERE.length >= 25); // ab 0.32.0 kommen weitere dazu; ab 0.21.0 mit Eva und Stephanus (021–022), ab 0.24.0 Josef/Hirte/Gabriel (023–025)
  // nur sichtbar, wenn ihr Ministry im Durchlauf ist (Ester steht immer im Charakter-Bereich)
  assert.equal(charakterAufFeld(charakterFuer('elia'), ['pfadfinder']), true);
  assert.equal(charakterAufFeld(charakterFuer('elia'), ['bibel']), false);
  assert.equal(charakterAufFeld(charakterFuer('ester'), []), true);
});

test('Geschwindigkeit: Jona ×2 (+0,1/Lv.), Elia ×4 (+0,2/Lv.), zusammen multipliziert; nur ihr Ministry', () => {
  const z = neu();
  assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 1);
  z.dauerhaft.mitarbeiter.jona = { level: 1, anzahl: 0 };
  assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 2);
  z.dauerhaft.mitarbeiter.elia = { level: 1, anzahl: 0 };
  assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 8);
  z.dauerhaft.mitarbeiter.jona.level = 3;
  z.dauerhaft.mitarbeiter.elia.level = 2;
  naehe(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 2.2 * 4.2);
  assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 1);
  z.dauerhaft.mitarbeiter.adam = { level: 1, anzahl: 0 };
  z.dauerhaft.mitarbeiter.gideon = { level: 10, anzahl: 0 };
  assert.equal(geschwindigkeitBonusFaktor(z, 'maennerchor'), 2);
  assert.equal(geschwindigkeitBonusFaktor(z, 'blasorchester'), 2.9);
  // Dauer ÷ Faktor, Spenden pro Sekunde × Faktor
  const pf = aufPlatz(MINISTRIES.find((m) => m.id === 'pfadfinder'), 3);
  const ohne = neu();
  z.dauerhaft.karten.pfadfinder = { ...ohne.dauerhaft.karten.pfadfinder };
  naehe(dauer(z, pf), dauer(ohne, pf) / (2.2 * 4.2));
  naehe(geschwindigkeitGesamt(z, pf), geschwindigkeitGesamt(ohne, pf) * 2.2 * 4.2);
  naehe(ertragSek(z, pf, 5), ertragSek(ohne, pf, 5) * 2.2 * 4.2);
});

test('Ester: Geschwindigkeit ×2 auf alle Ministries (+0,1/Lv.), zählt in die Kartenstärke', () => {
  const z = neu();
  const bibel = aktiveMinistries(z).find((m) => m.id === 'bibel') || aufPlatz(MINISTRIES[0], 1);
  const d = dauer(z, bibel);
  const staerke = kartenStaerke(z, bibel);
  z.dauerhaft.mitarbeiter.ester = { level: 1, anzahl: 0 };
  assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 2);
  assert.equal(geschwindigkeitBonusFaktor(z, 'orgel'), 2);
  naehe(dauer(z, bibel), d / 2);
  naehe(kartenStaerke(z, bibel), staerke * 2);
  z.dauerhaft.mitarbeiter.ester.level = 4;
  assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 2.3);
});

test('Alter Spielstand (0.19.x, Silbertruhe schon gekauft) lädt; Bronze/Silber kaufbar', () => {
  // Truhen-ids stehen nicht im Spielstand; ein alter Stand mit Abraham (aus der alten Silbertruhe) bleibt gültig.
  const alt = neu();
  alt.dauerhaft.mitarbeiter.abraham = { level: 2, anzahl: 3 };
  alt.dauerhaft.segen = 200;
  const daten = new Map([
    ['idlechurch_lauf', JSON.stringify(alt.lauf)],
    ['idlechurch_dauerhaft', JSON.stringify(alt.dauerhaft)],
    ['idlechurch_zuletzt', JSON.stringify(Date.now())],
  ]);
  const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k) };
  const z = laden(MINISTRIES, speicher);
  assert.deepEqual(z.dauerhaft.mitarbeiter.abraham, { level: 2, anzahl: 3 });
  assert.equal(z.dauerhaft.segen, 200);
  assert.ok(truheKaufen(z, truheFuer('bronze'), () => 0.5));
  assert.equal(z.dauerhaft.segen, 120);
  assert.ok(truheKaufen(z, truheFuer('silber'), () => 0.5));
  assert.equal(z.dauerhaft.segen, 20);
});
