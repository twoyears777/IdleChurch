// Ab 1.31.0 (Go Lukas 29.12.2026 „für Tester einbauen“): Gemeindegarten, Livestream und Missionsflieger hinter dem Schalter
// „neueministries“ samt ihren Gaben Reiche Ernte, Mediathek und Rückenwind. Ausführen: npm test
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { GABEN } from '../js/inhalte/pruefungen.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { ANIMATION } from '../design/aussehen.js';
import { ASSETS } from '../design/assets.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { schalterSetzen, ministryAn } from '../js/logik/schalter.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { karteDerStufe, truhenKarten, kartenGeben, selteneKartenAusAllen, sammelbareKarten } from '../js/logik/karten.js';
import { kartenshopWuerfeln, kartenshopAngebot } from '../js/logik/kartenshop.js';
import { tradeErzeugen } from '../js/logik/trades.js';
import { eigeneKarten } from '../js/logik/profilkarte.js';
import { aktiveGaben, gabeStaerke, spendenWirkung, ernteProzent } from '../js/logik/pruefungen.js';
import { rueckenwindStatus, rueckenwindFaktor, rueckenwindStarten, RUECKENWIND_VON } from '../js/logik/rueckenwind.js';
import { zeitVergeht, offlineMaxStunden, nachholen } from '../js/logik/spiel.js';
import { saeen } from './hilfen.mjs';
saeen();

const NEU = ['gemeindegarten', 'livestream', 'missionsflieger'];
const S = 1000, t0 = 1_800_000_000_000;
const an = () => schalterSetzen({ neueministries: true });
afterEach(() => schalterSetzen({}));
const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);

// Spielstand: die ersten Plätze gebaut, auf Platz 1 das gewünschte Ministry
function stand(id, level = 1) {
  const ids = [id, ...FEST.slice(1)];
  const z = { lauf: neuerLauf(MINISTRIES, ids), dauerhaft: neuDauerhaft(MINISTRIES) };
  for (const m of NEU) z.dauerhaft.karten[m] = { level, anzahl: 5, frei: true };
  z.dauerhaft.segen = 1e6;
  for (const m of ids) z.lauf.ministries[m].stufe = 10;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
}
const aktiv = (z) => aktiveMinistries(z);
const istNeu = (k) => k?.art === 'ministry' && NEU.includes(k.id);

test('Schalter neueministries: Voreinstellung aus, genau die drei hängen daran; Bilder und Texte sind da', () => {
  assert.equal(SCHALTER.voreinstellung.neueministries, false);
  assert.deepEqual(MINISTRIES.filter((m) => m.schalter === 'neueministries').map((m) => m.id), NEU);
  assert.deepEqual(NEU.map((id) => MINISTRIES.find((m) => m.id === id).seltenheit), ['selten', 'sehrSelten', 'ultraSelten']);
  for (const id of NEU) {
    const m = MINISTRIES.find((x) => x.id === id);
    assert.equal(m.start, false, id);
    for (const b of ['gebaeude', 'gebaeude-10', 'nacht', 'nacht-10', 'hintergrund']) assert.ok(existsSync(new URL(`../assets/ministries/${id}/${b}.webp`, import.meta.url)), `${id}/${b}`);
    assert.ok(TEXTE.pruefungen.gabeNamen[id], id);
    assert.ok(TEXTE.pruefungen.gabe(GABEN[id], gabeStaerke(GABEN[id], 1)), id);
  }
  assert.ok(existsSync(new URL('../' + ASSETS.welt.flieger, import.meta.url)));
});

test('Schalter aus: die drei kommen nirgends vor – Truhen, Karten-Shop, Trades, Profil, Gaben', () => {
  const z = stand('missionsflieger', 5); // auch wer die Karten als Tester schon hatte, sieht sie nicht mehr
  for (const m of MINISTRIES) if (!m.nurRaetsel) assert.equal(ministryAn(m), !NEU.includes(m.id), m.id);
  for (const stufe of REGELN.seltenheiten) assert.ok(!karteDerStufe(stufe).some(istNeu), stufe);
  assert.ok(!sammelbareKarten(z).some(istNeu));
  for (let i = 0; i < 300; i++) {
    assert.ok(!truhenKarten(z, 5, .3, Math.random, .3, .3).some(istNeu));
    assert.ok(!kartenshopWuerfeln(z, t0).felder.some(istNeu));
    const t = tradeErzeugen(z, t0, 'opa');
    assert.ok(!istNeu(t?.geben?.karte) && !istNeu(t?.bekommen?.karte));
  }
  // ein Angebot aus der Zeit mit Schalter wird nicht mehr gezeigt
  z.dauerhaft.kartenshop = { block: 1, felder: [{ art: 'ministry', id: 'livestream', stufe: 'sehrSelten', rest: 2 }, null, null] };
  assert.ok(!(kartenshopAngebot(z, t0) || []).some(istNeu));
  assert.ok(!eigeneKarten(z.dauerhaft).some(istNeu));
  assert.ok(!aktiveGaben(z).some((g) => NEU.includes(g.id)));
  assert.equal(rueckenwindStatus(z, t0).phase, 'fehlt');
  assert.equal(offlineMaxStunden(stand('livestream')), REGELN.offlineMaxStunden);
});

test('Schalter an: je eine Karte mehr in ihrer Seltenheit, die erste Karte schaltet das Ministry frei', () => {
  const vorher = REGELN.seltenheiten.map((s) => karteDerStufe(s).length);
  an();
  const nachher = REGELN.seltenheiten.map((s) => karteDerStufe(s).length);
  assert.deepEqual(REGELN.seltenheiten.filter((s, i) => nachher[i] === vorher[i] + 1), ['selten', 'sehrSelten', 'ultraSelten']);
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  assert.notEqual(z.dauerhaft.karten.missionsflieger?.frei, true, 'nicht von Anfang an frei');
  const gezogen = selteneKartenAusAllen(z, 200, Math.random, 'ultraSelten');
  assert.ok(gezogen.some((k) => k.id === 'missionsflieger'));
  const r = kartenGeben(z, [{ art: 'ministry', id: 'missionsflieger' }]);
  assert.equal(r[0].neu, true);
  assert.equal(z.dauerhaft.karten.missionsflieger.frei, true);
  assert.ok(eigeneKarten(z.dauerhaft).some(istNeu));
});

test('Spielstand von Testern übersteht das Ausschalten: Karte und Level bleiben gespeichert', () => {
  an();
  const z = stand('gemeindegarten', 7);
  schalterSetzen({});
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.karten.gemeindegarten.level, 7);
  assert.equal(z.dauerhaft.karten.gemeindegarten.frei, true);
  zeitVergeht(z, aktiv(z), 60); // läuft weiter, ohne Absturz
  assert.ok(Number.isFinite(z.lauf.spenden));
});

test('Reiche Ernte: +3 % je Stunde im Durchlauf, höchstens +40 %, beginnt nach dem Prestige von vorn', () => {
  an();
  const z = stand('gemeindegarten');
  const ohne = spendenWirkung(z);
  assert.equal(z.lauf.ernteSek || 0, 0);
  zeitVergeht(z, aktiv(z), 3600);
  assert.equal(z.lauf.ernteSek, 3600);
  assert.ok(Math.abs(spendenWirkung(z) / ohne - 1.03) < 1e-9);
  zeitVergeht(z, aktiv(z), 3600 * 40, 3); // Tempo-Faktor macht die Uhr nicht schneller
  assert.equal(z.lauf.ernteSek, 3600 * 41);
  assert.ok(Math.abs(spendenWirkung(z) / ohne - 1.4) < 1e-4);
  assert.match(TEXTE.pruefungen.gabe(GABEN.gemeindegarten, 3), /\+3 % je Stunde im Durchlauf \(höchstens \+40 %\)/);
  assert.equal(neuerLauf(MINISTRIES).ernteSek || 0, 0);
  assert.match(TEXTE.pruefungen.gabe(GABEN.livestream, 2), /^Offline-Zeit \+2 Stunden$/);
  assert.match(TEXTE.pruefungen.gabe(GABEN.missionsflieger, 60), /^Alle 10 Minuten: alle Ministries 60 Sekunden lang 3× so schnell$/);
  assert.equal(ernteProzent(GABEN.gemeindegarten, 3, -5), 0);
  assert.equal(ernteProzent(GABEN.gemeindegarten, 3, NaN), 0);
  // ohne Garten auf der Karte zählt nichts
  const o = stand('livestream');
  zeitVergeht(o, aktiv(o), 3600);
  assert.equal(o.lauf.ernteSek || 0, 0);
});

test('Reiche Ernte: ein langes Stück (Nachholen) bringt fast dasselbe wie viele kurze', () => {
  an();
  const a = stand('gemeindegarten'), b = stand('gemeindegarten');
  for (const z of [a, b]) for (const id of z.lauf.plaetze) z.lauf.ministries[id].automatisch = true;
  const lang = zeitVergeht(a, aktiv(a), 4 * 3600).verdient;
  let kurz = 0;
  for (let i = 0; i < 4 * 60; i++) kurz += zeitVergeht(b, aktiv(b), 60).verdient;
  assert.ok(lang > 0 && Math.abs(lang / kurz - 1) < 0.01, `${lang} gegen ${kurz}`);
});

test('Mediathek: Offline-Zeit 8 → 10 Stunden, wirkt auch beim Zurückkommen', () => {
  an();
  const z = stand('livestream'), ohne = stand('gemeindegarten');
  assert.equal(offlineMaxStunden(z), REGELN.offlineMaxStunden + 2);
  assert.equal(offlineMaxStunden(ohne), REGELN.offlineMaxStunden);
  assert.equal(nachholen(z, aktiv(z), t0, t0 + 20 * 3600 * S).sek, 10 * 3600);
  assert.equal(nachholen(ohne, aktiv(ohne), t0, t0 + 20 * 3600 * S).sek, 8 * 3600);
  z.lauf.ministries.livestream.stufe = 0; // noch nicht gebaut
  assert.equal(offlineMaxStunden(z), REGELN.offlineMaxStunden);
});

test('Rückenwind: Anflug, 60 s dreifaches Tempo, dann alle 10 Minuten wieder', () => {
  an();
  assert.equal(RUECKENWIND_VON, 'missionsflieger');
  const { abstandSek, anflugSek, faktor } = REGELN.rueckenwind;
  const z = stand('missionsflieger');
  const phase = (sek) => rueckenwindStatus(z, t0 + sek * S).phase;
  assert.equal(phase(0), 'bereit');
  assert.equal(rueckenwindFaktor(z, t0), 1);
  assert.equal(rueckenwindStarten(z, t0), true);
  assert.equal(phase(0), 'anflug');
  assert.equal(rueckenwindFaktor(z, t0 + S), 1, 'erst, wenn der Flieger da ist');
  assert.equal(phase(anflugSek), 'aktiv');
  assert.equal(rueckenwindFaktor(z, t0 + (anflugSek + 30) * S), faktor);
  assert.equal(rueckenwindStatus(z, t0 + (anflugSek + 30) * S).rest, 30);
  assert.equal(rueckenwindFaktor(z, t0 + (anflugSek + 60) * S), 1);
  assert.equal(phase(anflugSek + 60), 'wartet');
  assert.equal(rueckenwindStarten(z, t0 + (abstandSek - 1) * S), false);
  assert.equal(rueckenwindStarten(z, t0 + abstandSek * S), true);
  assert.equal(ANIMATION.ueberflugMs > anflugSek * S, true, 'der Flieger ist beim Start des Winds noch zu sehen');
});

test('Rückenwind: Uhr zurückgestellt, Prestige und kaputter Speicher geben keinen zweiten Rückenwind', () => {
  an();
  const z = stand('missionsflieger');
  rueckenwindStarten(z, t0);
  assert.equal(rueckenwindStatus(z, t0 - 3600 * S).phase, 'wartet');
  assert.equal(rueckenwindStarten(z, t0 - 3600 * S + 60 * S), false);
  assert.equal(rueckenwindStarten(z, t0 - 3600 * S + REGELN.rueckenwind.abstandSek * S), true);
  const start = z.dauerhaft.windStart;
  z.lauf = stand('missionsflieger').lauf; // Prestige: neuer Lauf, gleicher dauerhafter Stand
  assert.equal(z.dauerhaft.windStart, start);
  z.dauerhaft.windStart = 'kaputt';
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.windStart, 0);
  z.lauf.ministries.missionsflieger.stufe = 0; // noch nicht gebaut: kein Flug
  assert.equal(rueckenwindStarten(z, t0), false);
});

test('Rückenwind: höheres Level weht länger, bleibt aber kürzer als der Abstand', () => {
  assert.equal(gabeStaerke(GABEN.missionsflieger, 1), 60);
  assert.ok(gabeStaerke(GABEN.missionsflieger, 30) > 60);
  assert.ok(gabeStaerke(GABEN.missionsflieger, 100) + REGELN.rueckenwind.anflugSek < REGELN.rueckenwind.abstandSek);
});

test('Überflug: sparsam (keine Filter, Masken, Kegel), Dauer in CSS und JS gleich, ohne Bewegung bei reduzierter Bewegung', () => {
  const css = readFileSync(new URL('../design/elemente-17v-rueckenwind.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /filter:|mask|clip-path|conic-gradient/);
  assert.match(css, new RegExp(`animation: ueberflug ${ANIMATION.ueberflugMs / 1000}s`));
  assert.match(css, /prefers-reduced-motion: reduce\) \{ \.ueberflug \{ display: none/);
});
