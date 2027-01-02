// Tests: Rainbow-Karte „ICH BIN“ (ab 1.41.0): drei Lichter, Finale in DESERT, Vereinen, „Drei in eins“, Regenbogen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { TEXTE_ICHBIN } from '../js/inhalte/texte/ichbin.js';
import { ICHBIN_BILDER } from '../design/ichbin.js';
import { ICHBIN } from '../js/inhalte/ichbin.js';
import { BESONDERE } from '../js/inhalte/mitarbeiter/index.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { schalterCharaktereAnwenden, fehlendeLegendaere } from '../js/logik/dreieinigkeit.js';
import { ergaenzen } from '../js/logik/speicher.js';
import { alleFaktorQuellen, alleFaktor, zeitVergeht } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { finalePostLesen, finalePostLeeren, finalePostMelden } from '../js/logik/finalepost.js';
import * as I from '../js/logik/ichbin.js';

const JETZT = Date.parse('2027-02-01T12:00:00+01:00');
const an = () => { schalterSetzen({ dreieinigkeit: true, ichbin: true }); schalterCharaktereAnwenden(); };
const aus = () => { schalterSetzen(null); schalterCharaktereAnwenden(); };
const laden_ = (roh) => { ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES); return roh; };
const karte = { level: 1, karten: 0 };
const stand = (ids = ['jahwe', 'jesus', 'geist']) => laden_({ dauerhaft: { mitarbeiter: Object.fromEntries(ids.map((id) => [id, { ...karte }])) }, lauf: {} });
const voll = (z, feld) => { for (let i = 0; i < ICHBIN.lichter.find((l) => l.feld === feld).ziel; i++) I.ichbinZaehlen(z, feld); };
const alleLichter = (z) => ICHBIN.lichter.forEach((l) => voll(z, l.feld));
function speicher() { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }

test('ICH BIN: Schalter aus oder nicht alle drei → nichts zählt, kein Charakter in den Listen', () => {
  aus();
  const z = stand();
  assert.equal(I.ichbinPhase(z), 'aus');
  an();
  assert.ok(!BESONDERE.some((c) => c.id === 'ichbin'), 'nie in Truhen, Shop, Album');
  const zwei = stand(['jahwe', 'jesus']);
  assert.equal(I.ichbinPhase(zwei), 'verborgen');
  assert.equal(I.ichbinZaehlen(zwei, 'wunder'), null);
  assert.equal(zwei.dauerhaft.ichbin, null);
  aus();
});

test('ICH BIN: Lichter, Finale (5 Siege oder zu dritt), Vereinen', () => {
  an();
  const z = stand();
  assert.equal(I.ichbinPhase(z), 'lichter');
  for (let i = 1; i < 21; i++) assert.equal(I.ichbinZaehlen(z, 'wunder'), null);
  assert.equal(I.ichbinZaehlen(z, 'wunder'), 'jesus', 'das letzte Wunder entzündet das Licht');
  assert.equal(I.ichbinFinaleZaehlen(z, { siege: 5, dritt: true }), false, 'vor den drei Lichtern zählt DESERT nicht');
  voll(z, 'prestiges'); voll(z, 'flammen');
  assert.equal(I.ichbinPhase(z), 'finale');
  assert.equal(I.ichbinVereinen(z, JETZT), false);
  assert.equal(I.ichbinFinaleZaehlen(z, { siege: 4, dritt: false }), true);
  assert.equal(I.ichbinPhase(z), 'finale');
  const dritt = structuredClone(z);
  assert.equal(I.ichbinFinaleZaehlen(dritt, { siege: 0, dritt: true }), true);
  assert.equal(I.ichbinPhase(dritt), 'bereit');
  I.ichbinFinaleZaehlen(z, { siege: 1, dritt: false });
  assert.equal(I.ichbinPhase(z), 'bereit');
  assert.ok(I.ichbinVereinen(z, JETZT));
  assert.equal(I.ichbinVereinen(z, JETZT), false, 'nur einmal');
  assert.equal(I.ichbinPhase(laden_(structuredClone(z))), 'da', 'übersteht Speichern und Laden');
  assert.ok(z.dauerhaft.mitarbeiter.jesus && z.dauerhaft.mitarbeiter.jahwe && z.dauerhaft.mitarbeiter.geist, 'die drei Karten bleiben');
  aus();
});

test('Drei in eins: einmal je Durchlauf, 66 Minuten Ertrag, danach +5 % bis zum Prestige', () => {
  an();
  const z = stand(); alleLichter(z); I.ichbinFinaleZaehlen(z, { siege: 5 }); I.ichbinVereinen(z, JETZT);
  const m = aktiveMinistries(z)[0];
  z.lauf.ministries[m.id] = { stufe: 10, fortschritt: 0, automatisch: true };
  const vorher = alleFaktor(z);
  assert.equal(I.ichbinTempoPlus(z, JETZT), 0);
  assert.ok(I.ichbinStarten(z, JETZT));
  assert.equal(I.ichbinStarten(z, JETZT + 1e6), false);
  assert.ok(Math.abs(alleFaktor(z) / vorher - 1.05) < 1e-9);
  assert.ok(alleFaktorQuellen(z).some((q) => q.art === 'licht'));
  // 33 s im Spiel bringen so viel wie 66 min ohne
  const ohne = structuredClone(z);
  let summe = 0;
  for (let t = 0; t < ICHBIN.wirkung.dauerSek; t++) summe += zeitVergeht(z, [m], 1, 1 + I.ichbinTempoPlus(z, JETZT + t * 1000)).verdient;
  const soll = zeitVergeht(ohne, [m], ICHBIN.wirkung.dauerSek * ICHBIN.wirkung.minutenProSek * 60).verdient;
  assert.ok(Math.abs(summe / soll - 1) < 0.01, `${summe} statt ${soll}`);
  assert.equal(I.ichbinWirkung(z, JETZT + 33000).phase, 'regenbogen');
  assert.equal(I.ichbinTempoPlus(z, JETZT + 33000), 0);
  assert.equal(I.ichbinTippen(z, m.id, JETZT + 33000), 0);
  z.lauf.ichbinStart = 0; // Prestige
  assert.equal(I.ichbinWirkung(z, JETZT + 34000).phase, 'bereit');
  aus();
});

test('Drei in eins: Flammen mit Pause je Ministry und Obergrenze', () => {
  an();
  const z = stand(); alleLichter(z); I.ichbinFinaleZaehlen(z, { dritt: true }); I.ichbinVereinen(z, JETZT);
  const W = ICHBIN.wirkung, [a, b] = MINISTRIES;
  z.lauf.ministries[a.id] = { stufe: 1, fortschritt: 0, automatisch: true };
  z.lauf.ministries[b.id] = { stufe: 0, fortschritt: 0, automatisch: false };
  I.ichbinStarten(z, JETZT);
  assert.equal(I.ichbinTippen(z, b.id, JETZT), 0, 'nicht gebaut');
  assert.equal(I.ichbinTippen(z, a.id, JETZT), W.tippSek);
  assert.equal(I.ichbinTippen(z, a.id, JETZT + W.tippPauseMs - 1), 0);
  let n = 1;
  for (let t = W.tippPauseMs; t < W.dauerSek * 1000; t += W.tippPauseMs) if (I.ichbinTippen(z, a.id, JETZT + t)) n++;
  assert.ok(n <= W.tippsMax);
  aus();
});

test('DESERT legt Siege ab, die Kirche holt sie ab; Goldtruhen-Garantie gilt dauerhaft', () => {
  const s = speicher();
  assert.equal(finalePostLesen(s), null);
  finalePostMelden({ sieg: true }, s); finalePostMelden({ dritt: true }, s); finalePostMelden({ sieg: true }, s);
  assert.deepEqual(finalePostLesen(s), { siege: 2, dritt: true });
  finalePostLeeren(s);
  assert.equal(finalePostLesen(s), null);
  an();
  assert.deepEqual(fehlendeLegendaere(stand(['jesus'])).sort(), ['geist', 'jahwe'], 'auch nach dem Mini-Event');
  aus();
});

test('ICH BIN: Ankündigung verrät weder Name noch Bild, nur mit Schalter, Film klein genug, nichts Schweres fürs iPhone', () => {
  const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  const T = TEXTE_ICHBIN.ichbin, A = T.ankuendigung, js = lies('js/ansicht/ichbinankuendigung.js'), css = lies('design/elemente-17za-ichbin-ankuendigung.css');
  for (const k of ['id', 'neu', 'titel', 'text', 'textAlle', 'knopf', 'knopfAlle', 'spaeter', 'start', 'tonAn', 'tonAus']) assert.ok(A[k], k);
  assert.ok(!JSON.stringify(A).includes(T.name), 'Name bleibt geheim');
  assert.doesNotMatch(js, /ICHBIN_BILDER\.(grund|bogen)|ichbin\.name/, 'Bild bleibt geheim');
  assert.match(lies('js/main.js'), /ichbinAnkuendigungGeprueft \|\| desertGezeigt \|\| [^;]*!ichbinAn\(\)[^;]*!frei\(\)\) return;/);
  assert.match(js, /classList\.remove\('fenster-auf', 'welt-verdeckt'\)/);
  assert.match(js, /musikHalten\(true\)[\s\S]*/); assert.match(js, /musikHalten\(false\)/);
  assert.doesNotMatch(css, /filter:|mask|clip-path|conic-gradient/);
  assert.ok(statSync(new URL(`../${ICHBIN_BILDER.film}`, import.meta.url)).size < 1.5 * 1024 * 1024, 'Film lädt jeder einmal mit');
});
