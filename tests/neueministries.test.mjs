// Ab 1.32.0 (Go Lukas 29.12.2026 „für Tester einbauen“): Gemeindegarten, Livestream und Missionsflieger hinter dem Schalter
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
import { ASSETS, vorladePfade } from '../design/assets.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { schalterSetzen, ministryAn } from '../js/logik/schalter.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { karteDerStufe, truhenKarten, kartenGeben, selteneKartenAusAllen, sammelbareKarten } from '../js/logik/karten.js';
import { kartenshopWuerfeln, kartenshopAngebot } from '../js/logik/kartenshop.js';
import { tradeErzeugen } from '../js/logik/trades.js';
import { eigeneKarten, karteUmschalten } from '../js/logik/profilkarte.js';
import { auswahlPassend, auswahlUmschalten, aktiveGaben, gabeStaerke, spendenWirkung, ernteProzent } from '../js/logik/pruefungen.js';
import { rueckenwindStatus, rueckenwindFaktor, rueckenwindStarten, RUECKENWIND_VON } from '../js/logik/rueckenwind.js';
import { zeitVergeht, offlineMaxStunden, nachholen, prestige } from '../js/logik/spiel.js';
import { geschenkGeben, hatGeschenk } from '../js/logik/geschenk.js';
import { kartenListe } from '../admin/js/logik.js';
import { schoepfungPruefen } from '../js/logik/jahwe.js';
import { verfuegbareMinistries } from '../js/logik/plaetze.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { truhenVerteilung } from '../js/logik/truhen.js';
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
  assert.ok(vorladePfade({ flieger: true }).rest.includes(ASSETS.welt.flieger) && !vorladePfade({}).rest.includes(ASSETS.welt.flieger), 'nur vorladen, wenn er fliegen kann');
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
  assert.match(TEXTE.pruefungen.gabe(GABEN.gemeindegarten, 3), /\+3\u00a0% je Stunde im Durchlauf \(höchstens \+40\u00a0%\)/);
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

// start 10 h und 13 h: Die Obergrenze (13,3 h) liegt mitten im Stück, dort zahlte das Nachholen beim Prüfen bis zu 5 % zu viel
for (const [start, std, level] of [[0, 4, 1], [10, 8, 1], [13, 12, 30], [20, 5, 1]]) test(`Reiche Ernte: ${std} h Nachholen ab Stunde ${start} bringen dasselbe wie viele kurze Stücke (Lv. ${level})`, () => {
  an();
  const a = stand('gemeindegarten', level), b = stand('gemeindegarten', level);
  for (const z of [a, b]) { z.lauf.ernteSek = start * 3600; for (const id of z.lauf.plaetze) z.lauf.ministries[id].automatisch = true; }
  const lang = zeitVergeht(a, aktiv(a), std * 3600).verdient;
  let kurz = 0;
  for (let i = 0; i < std * 60; i++) kurz += zeitVergeht(b, aktiv(b), 60).verdient;
  assert.ok(lang > 0 && Math.abs(lang / kurz - 1) < 0.002, `${lang} gegen ${kurz}`);
  assert.equal(a.lauf.ernteSek, (start + std) * 3600);
  assert.equal(b.lauf.ernteSek, a.lauf.ernteSek);
});

test('Reiche Ernte: nach einem echten Prestige beginnt sie von vorn', () => {
  an();
  const z = stand('gemeindegarten');
  for (const id of z.lauf.plaetze) z.lauf.ministries[id] = { stufe: 60, fortschritt: 0, automatisch: true };
  z.lauf.ernteSek = 9999; z.lauf.spenden = 1e30;
  assert.ok(prestige(z, MINISTRIES, () => 0.5), 'Prestige geht');
  assert.equal(z.lauf.ernteSek || 0, 0);
});

// ---------- Funde beim Prüfen vor dem Release ----------
test('Jahwe erschafft kein Ministry, dessen Schalter aus ist, auch wenn sonst alles schon auf den Plätzen steht', () => {
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  z.dauerhaft.mitarbeiter.jahwe = { level: 1, anzahl: 0 }; z.lauf.charaktere = ['jahwe'];
  z.lauf.plaetze = verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id);
  const alle = MINISTRIES.filter(ministryAn), da = new Set();
  for (let i = 0; i < 40; i++) { delete z.lauf.schoepfung; const id = schoepfungPruefen(z, verfuegbareMinistries(MINISTRIES, z.dauerhaft), () => i / 40, alle); assert.ok(id); da.add(id); }
  assert.ok(!NEU.some((id) => da.has(id)), [...da].join());
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /schoepfungPruefen\(zustand, .*, MINISTRIES\.filter\(ministryAn\)\)/, 'main.js gibt nur Ministries weiter, die im Spiel sind');
});

test('Geschenk aus dem Admin-Panel: Eine Karte hinter einem ausgeschalteten Schalter kommt nicht an, der Rest schon', () => {
  const m = { id: 7, segen: 5, karten: [{ art: 'ministry', id: 'livestream', anzahl: 2 }, { art: 'ministry', id: 'bibel', anzahl: 1 }] };
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  assert.deepEqual(geschenkGeben(z, m).karten.map((k) => k.id), ['bibel']);
  assert.equal(z.dauerhaft.karten.livestream.frei, false);
  assert.equal(hatGeschenk({ karten: [m.karten[0]] }), false);
  an();
  assert.ok(geschenkGeben(z, { ...m, id: 8 }).karten.some((k) => k.id === 'livestream' && k.neu));
  assert.equal(kartenListe([], MINISTRIES).find((k) => k.id === 'livestream').schalter, 'neueministries', 'das Admin-Panel weist darauf hin');
});

test('Neuer Durchlauf: Geht der Schalter bei offener Seite aus, fallen die drei aus der Auswahl und man kann weiter antippen', () => {
  const plaetze = ['bibel', 'livestream', 'missionsflieger', 'orgel'], topf = ['bibel', 'orgel', 'jugendkreis', 'lobpreis'];
  const plan = auswahlPassend([...plaetze], plaetze, topf, 4);
  assert.deepEqual(plan, ['bibel', 'orgel']);
  assert.deepEqual(auswahlUmschalten(plan, topf, 'lobpreis', 4), ['bibel', 'orgel', 'lobpreis']);
  assert.equal(auswahlPassend(plan, plaetze, topf, 4), plan, 'eine passende Auswahl bleibt, wie sie ist');
  assert.deepEqual(auswahlPassend(null, topf, topf, 4), topf);
});

test('Überflug startet nicht hinter „Willkommen zurück!“, „Neue Karte!“, Truhen- und Prestige-Animation', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const start = main.slice(main.indexOf('function rueckenwindSchritt'), main.indexOf('ueberflugZeigen();'));
  assert.ok(start.indexOf('querySelector(UEBER_DER_KARTE)') > 0 && start.indexOf('querySelector(UEBER_DER_KARTE)') < start.indexOf('rueckenwindStarten('), 'erst schauen, dann starten');
  for (const k of ['.meldung', '.neue-karte-gross', '.truhen-show', '.prestige-anim']) assert.ok(main.match(/UEBER_DER_KARTE = '([^']*)'/)[1].split(', ').includes(k), k);
  assert.match(main, /rueckenwindFaktor\(zustand, jetztMs\)/, 'die Spielschleife rechnet ihn mit');
});

test('Livestream und Missionsflieger kommen nur über die Chance ihrer Stufe, nicht als normale Karte', () => {
  an();
  const z = stand('livestream');
  const normal = sammelbareKarten(z).map((k) => k.id);
  assert.ok(normal.includes('gemeindegarten') && !normal.includes('livestream') && !normal.includes('missionsflieger'));
  assert.ok(karteDerStufe('sehrSelten').some((k) => k.id === 'livestream') && karteDerStufe('ultraSelten').some((k) => k.id === 'missionsflieger'), 'dort leveln sie weiter');
  const vorher = stand('livestream'); for (const id of NEU) vorher.dauerhaft.karten[id].frei = false;
  const chance = (y, t, stufe) => truhenVerteilung(y, t).find((v) => v.stufe === stufe)?.anteil || 0;
  for (const t of TRUHEN) for (const stufe of ['sehrSelten', 'ultraSelten']) assert.ok(Math.abs(chance(z, t, stufe) - chance(vorher, t, stufe)) < 1e-9, `${t.id} ${stufe}: Freischalten ändert die Chance nicht`);
});

test('Profil-Karte: eine Lieblingskarte, deren Schalter aus ist, belegt keinen Platz', () => {
  an();
  const z = stand('missionsflieger'), d = z.dauerhaft;
  for (const id of FEST.slice(1, 4)) d.karten[id] = { level: 2, anzahl: 0, frei: true };
  for (const id of ['missionsflieger', FEST[1], FEST[2]]) assert.equal(karteUmschalten(d, 'ministry', id), true, id);
  assert.equal(karteUmschalten(d, 'ministry', FEST[3]), false, 'voll');
  schalterSetzen({});
  assert.equal(karteUmschalten(d, 'ministry', FEST[3]), true);
  assert.equal(karteUmschalten(d, 'ministry', 'livestream'), false);
  assert.deepEqual(d.profilKarte.karten.map((k) => k.id), [FEST[1], FEST[2], FEST[3]]);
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
