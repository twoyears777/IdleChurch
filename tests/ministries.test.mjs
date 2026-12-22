// Tests zu ministries (zusammengelegt aus tests/neu016, neu017). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
const START_MINISTRIES = MINISTRIES.filter((m) => m.start !== false);
import { charakterFuer, mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { aktiveMinistries, verfuegbareMinistries } from '../js/logik/plaetze.js';
import { ergaenzen, laden, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { kartenBoni } from '../js/logik/formeln.js';
import { kartenGeben, selteneKarte, zufallsKarten } from '../js/logik/karten.js';
import { bauen, dauer, nachholen, prestige, zeitVergeht } from '../js/logik/spiel.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { tempoFaktor, tempoStarten, tempoStatus } from '../js/logik/tempo.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu016.test.mjs =====
{
  // Tests für 0.16.0: neue Ministries mit Karte zum Freischalten, Start mit 7 Ministries und 1 Mitarbeiter,
  // seltene Ministries etwas stärker.

  const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  const NEU = ['krabbelgruppe', 'blasorchester', 'pfadfinder', 'jungschar', 'kirchencafe'];

  test('Neuer Spielstand: 7 Start-Ministries, nur der Mitarbeiter von Platz 1', () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    assert.equal(z.lauf.plaetze.length, 7);
    assert.ok(z.lauf.plaetze.every((id) => START_MINISTRIES.some((m) => m.id === id)), 'nur Start-Ministries');
    const ma = mitarbeiterFuer(z.lauf.plaetze[0]);
    assert.deepEqual(Object.keys(z.dauerhaft.mitarbeiter), [ma.id]);
  });

  test('Ministries ohne Start-Platz kommen erst mit ihrer Karte in die Auswahl', () => {
    const z = { dauerhaft: neuDauerhaft(MINISTRIES) };
    const ids = () => verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id);
    assert.equal(ids().length, 7);
    assert.ok(!ids().includes('senioren') && !ids().includes('pfadfinder'));
    const r = kartenGeben(z, [{ art: 'ministry', id: 'pfadfinder' }, { art: 'ministry', id: 'senioren' }]);
    assert.ok(r.every((k) => k.neu), 'erste Karte schaltet frei – auch aus Truhen (ohne freischalten)');
    assert.ok(ids().includes('pfadfinder') && ids().includes('senioren'));
    assert.equal(ids().length, 9);
  });

  test('Start-Ministries, die noch nicht gebaut sind, werden durch Truhen-Karten nicht freigeschaltet', () => {
    const z = { dauerhaft: neuDauerhaft(MINISTRIES) };
    assert.deepEqual(kartenGeben(z, [{ art: 'ministry', id: 'orgel' }]), []);
    assert.equal(z.dauerhaft.karten.orgel.frei, false);
  });

  test('Gewöhnliche gesperrte Karten kommen aus normalen Ziehungen, seltene Ministries über selteneKarte', () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    let n = 0; const zufall = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
    const ids = new Set(zufallsKarten(z, 300, zufall).map((k) => k.id));
    assert.ok(ids.has('krabbelgruppe') && ids.has('blasorchester') && ids.has('senioren'));
    assert.ok(!ids.has('pfadfinder'), 'seltene nicht aus normalen Ziehungen');
    const selten = new Set(Array.from({ length: 200 }, () => selteneKarte(z, zufall).id));
    for (const id of ['pfadfinder', 'jungschar', 'kirchencafe']) assert.ok(selten.has(id), id);
  });

  test('Seltene Ministries: +10 % auf den Grundwert (Lukas); ab 0.35.1 keine Level-Boni mehr', () => {
    assert.equal(REGELN.ministrySeltenFaktor.selten, 1.1);
    const pf = MINISTRIES.find((m) => m.id === 'pfadfinder');
    const kb = MINISTRIES.find((m) => m.id === 'krabbelgruppe');
    assert.equal(pf.seltenheit, 'selten');
    assert.equal(kb.seltenheit, 'gewoehnlich');
    assert.ok(Math.abs(kartenBoni(pf, 1).ertrag - 1.1) < 1e-9);
    assert.equal(kartenBoni(kb, 1).ertrag, 1);
    assert.ok(Math.abs(kartenBoni(pf, 9).ertrag - 1.1) < 1e-9, 'Level ändert nichts (nur die Gabe)');
    assert.equal(kartenBoni(kb, 30).geschwindigkeit, 1);
  });

  test('Neue Ministries haben keinen Mitarbeiter, Prestige zieht nur verfügbare Ministries', () => {
    for (const id of NEU.filter((x) => x !== 'krabbelgruppe')) assert.equal(mitarbeiterFuer(id), null); // ab 0.55.0: Zachäus → Krabbelgruppe
    const z = laden(MINISTRIES, speicherAttrappe());
    z.lauf.ministries[z.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
    prestige(z, MINISTRIES, () => 0.99);
    const erlaubt = new Set(verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id));
    assert.ok(z.lauf.plaetze.every((id) => erlaubt.has(id)));
  });

  test('Wer den Seniorennachmittag schon hat, behält ihn (alter Spielstand)', () => {
    const s = speicherAttrappe();
    const dauerhaft = neuDauerhaft(MINISTRIES.slice(0, 8));
    dauerhaft.karten.senioren.frei = true;
    s.setItem('idlechurch_dauerhaft', JSON.stringify(dauerhaft));
    s.setItem('idlechurch_lauf', JSON.stringify({ version: 5, spenden: 0, plaetze: ['bibel', 'orgel', 'jugendkreis', 'lobpreis', 'kinderkirche', 'kirchenchor', 'jugendgottesdienst'], ministries: {} }));
    const z = laden(MINISTRIES, s);
    assert.ok(verfuegbareMinistries(MINISTRIES, z.dauerhaft).some((m) => m.id === 'senioren'));
    assert.equal(z.dauerhaft.karten.pfadfinder.frei, false, 'neue Ministries sind gesperrt');
  });
}

// ===== aus neu017.test.mjs =====
{
  // Tests für 0.17.0: Tempo-Knopf x2. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const t0 = 1_000_000_000_000;
  const S = 1000;

  test('Tempo-Knopf: Regeln 1 min ×2, danach 5 min Abklingzeit', () => {
    assert.equal(REGELN.tempoFaktor, 3);
    assert.equal(REGELN.tempoDauerSek, 60);
    assert.equal(REGELN.tempoAbklingSek, 300);
  });

  test('Tempo-Knopf: bereit → aktiv → abklingen → bereit', () => {
    const z = neu();
    assert.equal(tempoStatus(z, t0).phase, 'bereit');
    assert.equal(tempoFaktor(z, t0), 1);
    assert.ok(tempoStarten(z, t0));
    assert.equal(tempoStatus(z, t0 + 10 * S).phase, 'aktiv');
    assert.equal(Math.round(tempoStatus(z, t0 + 10 * S).rest), 50);
    assert.equal(tempoFaktor(z, t0 + 59 * S), 3);
    assert.equal(tempoStarten(z, t0 + 30 * S), false, 'während des Boosts nicht nochmal');
    assert.equal(tempoStatus(z, t0 + 61 * S).phase, 'abklingen');
    assert.equal(tempoFaktor(z, t0 + 61 * S), 1);
    assert.equal(tempoStarten(z, t0 + 200 * S), false, 'während der Abklingzeit nicht');
    assert.equal(Math.round(tempoStatus(z, t0 + 120 * S).rest), 240);
    assert.equal(tempoStatus(z, t0 + 360 * S).phase, 'bereit');
    assert.ok(tempoStarten(z, t0 + 360 * S));
  });

  test('Tempo-Knopf: Uhr zurückgestellt → abklingen (ab 0.36.0, B9), kaputter Wert wird repariert', () => {
    const z = neu();
    tempoStarten(z, t0);
    assert.equal(tempoStatus(z, t0 - 5 * S).phase, 'abklingen');
    assert.equal(tempoStarten(z, t0 - 5 * S), false, 'Uhr zurück macht den Knopf nicht bereit');
    z.dauerhaft.tempoStart = 'kaputt';
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.tempoStart, 0);
  });

  test('Tempo-Knopf: Ministries laufen doppelt so schnell, offline ohne x2', () => {
    const a = neu();
    const b = neu();
    const m = aktiveMinistries(a)[0];
    for (const z of [a, b]) { z.lauf.spenden = 1e9; bauen(z, m); }
    const d = dauer(a, m);
    zeitVergeht(a, [m], d / 4, 2);
    zeitVergeht(b, [m], d / 4);
    assert.ok(Math.abs(a.lauf.ministries[m.id].fortschritt - d / 2) < 1e-9);
    assert.ok(Math.abs(b.lauf.ministries[m.id].fortschritt - d / 4) < 1e-9);
    // nachholen kennt keinen Tempo-Faktor
    const c = neu(); c.lauf.spenden = 1e9; bauen(c, m);
    const sek = Math.max(1.5, d * 0.4); // nachholen beginnt erst ab 1 s
    nachholen(c, [m], t0, t0 + sek * S);
    assert.ok(Math.abs(c.lauf.ministries[m.id].fortschritt - Math.min(sek, d)) < 1e-6);
  });

  test('Tempo-Knopf: bleibt bei Prestige erhalten (dauerhafter Spielstand)', () => {
    const z = neu();
    tempoStarten(z, t0);
    for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
    prestige(z, MINISTRIES, () => 0.3);
    assert.equal(z.dauerhaft.tempoStart, t0);
  });

  test('Prestige: kleine Chance auf seltene und sehr seltene Karten (ab 0.17.0)', () => {
    assert.equal(REGELN.prestigeSelteneChance, 0.02);
    assert.equal(REGELN.prestigeSehrSelteneChance, 0.005);
    const seltenheit = (k) => {
      if (k.art === 'ministry') return MINISTRIES.find((m) => m.id === k.id)?.seltenheit || 'gewoehnlich';
      return charakterFuer(k.id)?.seltenheit || 'gewoehnlich';
    };
    const zaehlen = (zufall) => {
      const z = neu();
      for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
      return prestige(z, MINISTRIES, zufall).karten.map(seltenheit);
    };
    // Würfel immer unter 0,5 % → jede Karte sehr selten; zwischen 0,5 % und 2,5 % → selten; darüber → gewöhnlich
    assert.ok(zaehlen(() => 0.001).every((s) => s === 'sehrSelten'));
    assert.ok(zaehlen(() => 0.01).every((s) => s === 'selten'));
    assert.ok(zaehlen(() => 0.5).every((s) => s === 'gewoehnlich'));
  });
}

// ab 0.44.0 (Wunsch Lukas): Männerchor heißt jetzt Kirchencafé – alte Spielstände behalten Level, Karten, Platz und Lauf
test('Alter Spielstand: Männerchor wird zum Kirchencafé, Level bleibt', async () => {
  const { ergaenzen } = await import('../js/logik/speicher.js');
  const { MINISTRIES, ALTE_IDS } = await import('../js/inhalte/ministries/index.js');
  assert.equal(ALTE_IDS.maennerchor, 'kirchencafe');
  const lauf = { spenden: 5, plaetze: ['bibel', 'maennerchor'], ministries: { bibel: { stufe: 3 }, maennerchor: { stufe: 7, fortschritt: 0.5, automatisch: true } } };
  const dauerhaft = { version: 99, karten: { maennerchor: { level: 12, frei: true, anzahl: 33 } }, mitarbeiter: { adam: { level: 4, anzahl: 1 } },
    kartenshop: { block: 1, felder: [{ id: 'maennerchor', art: 'ministry', stufe: 'selten' }] } };
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  assert.deepEqual(dauerhaft.karten.kirchencafe, { level: 12, frei: true, anzahl: 33 });
  assert.equal(dauerhaft.karten.maennerchor, undefined);
  assert.ok(lauf.plaetze.includes('kirchencafe'));
  assert.equal(lauf.ministries.kirchencafe.stufe, 7);
  assert.equal(lauf.ministries.kirchencafe.automatisch, true);
  assert.equal(JSON.stringify([lauf, dauerhaft]).includes('maennerchor'), false);
});

test('Profil eines Spielers mit älterer Version: Männerchor-Level zählt fürs Kirchencafé', async () => {
  const { profilAufbereiten } = await import('../js/logik/spielerprofil.js');
  const p = profilAufbereiten({ name: 'X', ministries: { maennerchor: 9 }, charaktere: {} });
  assert.deepEqual(p.beste.find((k) => k.id === 'kirchencafe'), { art: 'ministry', id: 'kirchencafe', level: 9 });
});
