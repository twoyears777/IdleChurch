// Tests 1.31.0: 48-h-Event „Turmbau zu Babel“ (babel-2026, Wunsch Lukas 29.12.2026: neues Event nach dem Arche-System) – Werte wie die Arche,
// Termin 30.12. 18 Uhr – 1.1. 18 Uhr, Schalter aus, Texte, Bilder (3D per Skript, werkzeuge/babel/), Welt, Quests mit Minispielen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { eventFuer } from '../js/inhalte/events/index.js';
import { zeitMs, laufendeEvents, angekuendigteEvents, testerSetzen } from '../js/logik/events.js';
import { schalterSetzen, eventSchalter } from '../js/logik/schalter.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { EVENT_WELT } from '../design/eventwelt.js';
import { EVENT_BILDER } from '../design/assets.js';
import { DEKO_GANZ } from '../design/deko.js';
import { TURM } from '../design/turmstapeln.js';
import { WIMMEL_JE } from '../design/wimmelbild.js';
import { FANGEN } from '../design/ziegelfangen.js';
import { eventMinistries, neuerEventStand, eventStandPruefen, eventQuestsSichern, eventQuestTruheOeffnen } from '../js/logik/eventlauf.js';
import { kisteAbladen, paareAnBord, archeTruheOeffnen, questArt, questPause } from '../js/logik/archequests.js';
import { fangFaktor, fangTempo, naechsterOrt, imKorb, ziegelGefangen } from '../js/logik/ziegelfangen.js';
import { etageSetzen, pendelX, etagenTempo, etageGeschafft, etageNote, etagenFaktor } from '../js/logik/turmstapeln.js';

const da = (p) => existsSync(new URL(p, new URL('..', import.meta.url)));
const B = eventFuer('babel-2026');
const ids = (liste) => liste.map((e) => e.id);
const t = zeitMs;

test('1.31.0 Babel: Werte und Belohnungen 1:1 wie die Arche, 48 h, Schalter aus', () => {
  assert.equal(B.bilder, 'babel');
  const V = eventFuer('arche-2026');
  for (const f of ['bauenKosten', 'questTruhe', 'schlitten', 'belohnungen', 'abzeichen', 'kalender', 'truhe', 'charaktere', 'elefantKisten', 'archeTruhe']) assert.deepEqual(B[f], V[f], f);
  assert.deepEqual(B.ministries.map((m) => m.bildVon), V.ministries.map((m) => m.bildVon));
  assert.deepEqual(B.quests.find((q) => q.art === 'fangen'), { art: 'fangen', ziel: 40, pauseMin: 20 }, 'ab 1.32.0 statt der Sprachpaare');
  assert.equal(t(B.ende) - t(B.start), 48 * 3600e3);
  assert.equal(t(B.start), t('2026-12-30T18:00:00+01:00'));
  assert.ok(t(B.start) > t(V.ende), 'nicht gleichzeitig mit der Arche');
  assert.equal(SCHALTER.voreinstellung[eventSchalter('babel-2026')], false);
});

test('1.31.0 Babel: ohne Schalter unsichtbar, mit Schalter angekündigt und 30.12. 18 Uhr – 1.1. 18 Uhr offen', () => {
  testerSetzen(false);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-30T12:00:00+01:00'))).includes('babel-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-31T12:00:00+01:00'))).includes('babel-2026'));
  schalterSetzen({ [eventSchalter('babel-2026')]: true });
  assert.ok(ids(angekuendigteEvents(t('2026-12-30T12:00:00+01:00'))).includes('babel-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-30T17:59:00+01:00'))).includes('babel-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-30T18:01:00+01:00'))).includes('babel-2026'));
  assert.ok(ids(laufendeEvents(t('2027-01-01T17:59:00+01:00'))).includes('babel-2026'));
  assert.ok(!ids(laufendeEvents(t('2027-01-01T18:01:00+01:00'))).includes('babel-2026'));
  schalterSetzen(null);
});

test('1.31.0 Babel: Texte (alle Schlüssel der Arche), Bilder, Lichter und Deko vorhanden', () => {
  const tx = TEXTE.events['babel-2026'], V = TEXTE.events['arche-2026'];
  for (const k of Object.keys(V)) if (!['kette', 'laternenFertig', 'wimmel'].includes(k)) assert.ok(k in tx, k); // Laternen-Quest und Wimmelbild gibt es nur bei der Arche (Babel ab 1.32.0 ohne Wimmelbild)
  for (const k of Object.keys(V.arche)) assert.ok(k in tx.arche, 'arche.' + k);
  for (const m of B.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.babel;
  for (const f of [...b.dateien, 'ui/event.webp', 'ui/quest-paare.webp', 'ui/quest-stapeln.webp', 'ui/quest-fangen.webp', 'ui/kiste.webp', 'ui/stand.webp', 'ui/truhe.webp', 'ui/truheauf.webp']) assert.ok(da(b.ordner + f), f);
  for (const m of B.ministries) for (const s of ['a', 'b']) assert.ok(da(`assets/events/babel/lichter/${m.bildVon}-${s}.webp`), m.bildVon);
  for (const d of EVENT_WELT.babel.deko) {
    assert.ok(da('assets/deko/' + d.bild), d.bild);
    if (d.anim) assert.ok(DEKO_GANZ.includes(d.anim.art) || ['rauch', 'flackern'].includes(d.anim.art), d.anim.art);
  }
  for (const [bild] of TURM.deko) assert.ok(da(bild), bild);
  for (const bild of Object.values(FANGEN.bilder)) assert.ok(da(bild), bild);
  assert.ok(!WIMMEL_JE.babel, 'Babel-Wimmelbild ist seit 1.32.0 raus');
});

// ---------- Quests ----------
const M = eventMinistries(B);
const JETZT = Date.now();
function frisch() { const s = neuerEventStand(B, M, JETZT); eventQuestsSichern(s, B, M); return s; }

test('1.32.0 Babel-Quests: Ziegel fangen, Kamel, Turm stapeln, jede mit Titel und Texten', () => {
  const s = frisch(), tx = TEXTE.events['babel-2026'];
  assert.deepEqual(s.lauf.quests.map((q) => q.art).sort(), ['fangen', 'schlitten', 'stapeln']);
  for (const q of B.quests) assert.ok(tx.quests.titel[q.art], q.art);
  for (const k of ['titel', 'etage', 'tipp', 'note', 'faktor', 'linie', 'unterLinie', 'noten', 'summe', 'vorbeiTitel', 'vorbeiText', 'nochmal', 'zu', 'fertigTitel', 'fertigText', 'fertigKnopf', 'rufe']) assert.ok(tx.stapeln[k], 'stapeln.' + k);
  for (const k of ['titel', 'stand', 'tipp', 'faktor', 'kombo', 'krug', 'runter', 'vorbeiTitel', 'vorbeiText', 'noten', 'summe', 'nochmal', 'zu', 'fertigTitel', 'fertigText', 'fertigKnopf', 'rufe']) assert.ok(tx.fangen[k], 'fangen.' + k);
  assert.ok(!('wimmelTiere' in B) && !('wimmel' in tx), 'Reste vom Wimmelbild raus');
});

test('1.32.0 Ein alter Spielstand mit der Sprachpaare-Quest bekommt „Ziegel fangen“', () => {
  const s = frisch();
  const i = s.lauf.quests.findIndex((q) => q.art === 'fangen');
  s.lauf.quests[i] = { art: 'paare', ziel: 3, stand: 1, saat: 5, gefunden: ['maurer'] };
  eventQuestsSichern(s, B, M);
  assert.deepEqual(s.lauf.quests.map((q) => q.art).sort(), ['fangen', 'schlitten', 'stapeln']);
});

test('1.32.0 Ziegel fangen: Combo-Faktor, Tempo wird schwerer, Teile bleiben erreichbar, Korb fängt nur, was drüber ist', () => {
  assert.deepEqual([0, 1, 4, 5, 9, 10, 19, 20, 99].map((k) => fangFaktor(B, k)), [1, 1, 1, 2, 2, 3, 3, 4, 4]);
  const a = fangTempo(B, 0), z = fangTempo(B, B.fangen.vollNach);
  assert.ok(a.fall < z.fall && a.abstand > z.abstand && a.krug < z.krug);
  assert.deepEqual(fangTempo(B, 300), z);
  const F = B.fangen;
  let x = 0.5;
  for (let i = 0; i < 500; i++) {
    const n = naechsterOrt(B, x);
    assert.ok(n >= F.rand && n <= 1 - F.rand && Math.abs(n - x) <= F.sprung + 1e-9);
    x = n;
  }
  assert.ok(imKorb(0, F.korb, F.teil) && imKorb(0.17, F.korb, F.teil));
  assert.ok(!imKorb(0.25, F.korb, F.teil) && !imKorb(-0.25, F.korb, F.teil));
});

test('1.32.0 Ziegel fangen: jeder Ziegel zählt und bringt Ziegel, Combo bringt mehr, bei 40 fertig, Pause, übersteht Laden', () => {
  const s = frisch(), vorher = s.event.gesammelt;
  const e1 = ziegelGefangen(s, B, M, 1), e2 = ziegelGefangen(s, B, M, 20);
  assert.ok(e1.sterne > 0 && e2.sterne > e1.sterne && e1.faktor === 1 && e2.faktor === 4);
  assert.ok(s.event.gesammelt > vorher);
  assert.equal(questArt(s, 'fangen').stand, 2);
  const sp = eventStandPruefen(JSON.parse(JSON.stringify(s)), B, M, JETZT); eventQuestsSichern(sp, B, M);
  assert.equal(questArt(sp, 'fangen').stand, 2, 'übersteht Laden');
  let r = null;
  for (let k = 3; k <= 40; k++) r = ziegelGefangen(s, B, M, k);
  assert.equal(r.fertig, true);
  assert.equal(ziegelGefangen(s, B, M, 41), null, 'voll: nichts mehr');
  const i = s.lauf.quests.findIndex((x) => x.art === 'fangen');
  assert.ok(eventQuestTruheOeffnen(s, B, M, i).sterne > 0);
  assert.ok(questPause(questArt(s, 'fangen')) > 19 * 60000, 'ruht 20 Min.');
  assert.equal(ziegelGefangen(s, B, M, 1), null, 'in der Pause zählt nichts');
  assert.ok(ziegelGefangen(s, B, M, 1, Date.now() + 21 * 60000));
  assert.equal(paareAnBord(s), 1, 'ein Stockwerk mehr für die Turm-Truhe');
});

test('1.31.0 Turm stapeln: Überhang bricht ab, knapp daneben ist perfekt, ganz daneben fällt', () => {
  const unten = { x: 0.2, b: 0.6 };
  assert.deepEqual(etageSetzen(unten, { x: 0.21, b: 0.6 }, 0.025), { x: 0.2, b: 0.6, perfekt: true, ab: null });
  const r = etageSetzen(unten, { x: 0.3, b: 0.6 }, 0.025);
  assert.equal(r.perfekt, false); assert.ok(Math.abs(r.x - 0.3) < 1e-9 && Math.abs(r.b - 0.5) < 1e-9);
  assert.ok(Math.abs(r.ab.x - 0.8) < 1e-9 && Math.abs(r.ab.b - 0.1) < 1e-9, 'rechts bricht 0,1 ab');
  assert.equal(etageSetzen(unten, { x: 0.85, b: 0.3 }, 0.025), null);
  // Pendel bleibt im Bereich, schwingt über den Rand hinaus und kommt zurück
  const R = B.stapeln;
  for (let k = 0; k < 400; k++) {
    const x = pendelX(k * 0.05, 0.4, 0.8, k % 2 === 0, R.rand);
    assert.ok(x >= -0.4 * R.rand - 1e-9 && x <= 1 - 0.4 * (1 - R.rand) + 1e-9, String(x));
  }
  assert.ok(etagenTempo(B, 1, 10) < etagenTempo(B, 10, 10));
  assert.equal(etagenTempo(B, 1, 10), R.tempo[0]); assert.equal(etagenTempo(B, 10, 10), R.tempo[1]);
});

test('1.32.0 Turm stapeln: Note je Etage (knapp/gut/perfekt) mit Faktor, Perfekt in Folge zählt hoch bis zum Deckel', () => {
  const unten = { x: 0.2, b: 0.6 };
  assert.equal(etageNote(etageSetzen(unten, { x: 0.21, b: 0.6 }, 0.025), 0.6, B), 'perfekt');
  assert.equal(etageNote(etageSetzen(unten, { x: 0.26, b: 0.6 }, 0.025), 0.6, B), 'gut', '0,06 von 0,6 = 10 % Überhang');
  assert.equal(etageNote(etageSetzen(unten, { x: 0.4, b: 0.6 }, 0.025), 0.6, B), 'knapp', '0,2 von 0,6 = 33 %');
  assert.deepEqual(['knapp', 'gut'].map((n) => etagenFaktor(B, n, 0)), [1, 2]);
  assert.deepEqual([1, 2, 3, 4, 9].map((k) => etagenFaktor(B, 'perfekt', k)), [3, 4, 5, 6, 6]);
});

test('1.31.0/1.32.0 Turm stapeln: Ziegel nur für neue Höhen, Faktor bringt mehr, bei 10 fertig, in der Pause nichts', () => {
  const s = frisch(), vorher = s.event.gesammelt;
  const e1 = etageGeschafft(s, B, M, 1, 1), e2 = etageGeschafft(s, B, M, 2, 4);
  assert.ok(e1.sterne > 0 && e2.sterne > e1.sterne);
  assert.ok(s.event.gesammelt > vorher);
  assert.equal(etageGeschafft(s, B, M, 2, 1), null, 'gleiche Höhe zählt nicht zweimal (nach „Nochmal“)');
  assert.equal(etageGeschafft(s, B, M, 1, 1), null);
  assert.equal(questArt(s, 'stapeln').stand, 2);
  const sp = eventStandPruefen(JSON.parse(JSON.stringify(s)), B, M, JETZT); eventQuestsSichern(sp, B, M);
  assert.equal(questArt(sp, 'stapeln').stand, 2, 'übersteht Laden');
  let fertig = null;
  for (let h = 3; h <= 10; h++) fertig = etageGeschafft(s, B, M, h, 99).fertig; // Faktor über dem Deckel wird gekappt
  assert.equal(fertig, true);
  assert.equal(etageGeschafft(s, B, M, 11, 1), null, 'über dem Ziel nichts mehr');
  const i = s.lauf.quests.findIndex((x) => x.art === 'stapeln');
  assert.ok(eventQuestTruheOeffnen(s, B, M, i).sterne > 0);
  assert.ok(questPause(questArt(s, 'stapeln')) > 19 * 60000);
  assert.equal(etageGeschafft(s, B, M, 1, 1), null, 'in der Pause zählt nichts');
  assert.ok(etageGeschafft(s, B, M, 1, 1, Date.now() + 21 * 60000));
});

test('1.31.0 Kamel und Turm-Truhe: 3 Ladungen je Kamel, Truhe ab 6 Stockwerken', () => {
  const s = frisch();
  assert.deepEqual([1, 2, 3, 4].map(() => kisteAbladen(s, B)), [false, false, true, false]);
  s.event.anBord = 5; assert.equal(archeTruheOeffnen(s, B, M), 0);
  s.event.anBord = 6; assert.ok(archeTruheOeffnen(s, B, M) >= B.archeTruhe.sterneMin);
});
