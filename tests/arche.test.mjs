// Tests 1.25.0: Kurz-Event „Arche Noah“ (arche-2026, Wunsch Lukas 25.12.2026) – Werte wie Atlantis, Termin 27.–29.12. 18 Uhr,
// Schalter aus, Texte, Bilder (3D per Skript, werkzeuge/arche/), Welt.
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
import { KARTE_MASSE } from '../design/aussehen.js';
import { dekoRand, wegSchwung } from '../js/ansicht/welt/hilfen.js';
import { WIMMEL } from '../design/wimmelbild.js';
import { WIMMEL_SZENE } from '../design/wimmelbild-szene.js';
import { eventMinistries, neuerEventStand, eventStandPruefen, eventQuestsSichern, eventQuestTruheOeffnen } from '../js/logik/eventlauf.js';
import { gesuchteTiere, paarGefunden, dunkleLaternen, laterneAnzuenden, kisteAbladen, paareAnBord, archeTruheOeffnen, questArt, questPause } from '../js/logik/archequests.js';

const da = (p) => existsSync(new URL(p, new URL('..', import.meta.url)));
const A = eventFuer('arche-2026');
const ids = (liste) => liste.map((e) => e.id);
const t = zeitMs;

test('1.25.0 Arche Noah: Werte und Belohnungen 1:1 wie Atlantis, 48 h, 24 h Pause, Schalter aus', () => {
  assert.equal(A.bilder, 'arche');
  const V = eventFuer('atlantis-2026');
  for (const f of ['bauenKosten', 'questTruhe', 'schlitten', 'belohnungen', 'abzeichen', 'kalender', 'truhe', 'charaktere']) assert.deepEqual(A[f], V[f], f);
  assert.deepEqual(A.ministries.map((m) => m.bildVon), V.ministries.map((m) => m.bildVon));
  assert.equal(t(A.ende) - t(A.start), 48 * 3600e3);
  assert.equal(t(A.start) - t(V.ende), 24 * 3600e3);
  assert.equal(SCHALTER.voreinstellung[eventSchalter('arche-2026')], false);
});

test('1.25.0 Arche Noah: ohne Schalter unsichtbar, mit Schalter angekündigt und 27.12. 18 Uhr – 29.12. 18 Uhr offen', () => {
  testerSetzen(false);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-26T12:00:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-28T12:00:00+01:00'))).includes('arche-2026'));
  schalterSetzen({ [eventSchalter('arche-2026')]: true });
  assert.ok(ids(angekuendigteEvents(t('2026-12-26T12:00:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-27T17:59:00+01:00'))).includes('arche-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-27T18:01:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-29T18:01:00+01:00'))).includes('arche-2026'));
  schalterSetzen(null);
});

test('1.25.0 Arche Noah: Texte (alle Schlüssel von Atlantis), Bilder, Lichter und Deko vorhanden', () => {
  const tx = TEXTE.events['arche-2026'], V = TEXTE.events['atlantis-2026'];
  for (const k of Object.keys(V)) assert.ok(k in tx, k);
  for (const m of A.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.arche;
  for (const f of [...b.dateien, 'ui/event.webp']) assert.ok(da(b.ordner + f), f);
  for (const m of A.ministries) for (const s of ['a', 'b']) assert.ok(da(`assets/events/arche/lichter/${m.bildVon}-${s}.webp`), m.bildVon);
  for (const d of EVENT_WELT.arche.deko) {
    assert.ok(da('assets/deko/' + d.bild), d.bild);
    if (d.anim) assert.ok(DEKO_GANZ.includes(d.anim.art) || ['rauch', 'flackern'].includes(d.anim.art), d.anim.art);
  }
});

// ---------- Quests zum Selberspielen (Wunsch Lukas 25.12.2026) ----------
const M = eventMinistries(A);
const JETZT = Date.now();
function frisch() { const s = neuerEventStand(A, M, JETZT); eventQuestsSichern(s, A, M); return s; }

test('1.25.0 Arche-Quests: die drei Arten, jede mit Titel; Tiere haben Bilder, Namen und Rufe', () => {
  const s = frisch(), tx = TEXTE.events['arche-2026'];
  assert.deepEqual(s.lauf.quests.map((q) => q.art).sort(), ['laternen', 'paare', 'schlitten']);
  for (const q of A.quests) assert.ok(tx.quests.titel[q.art], q.art);
  for (const x of A.wimmelTiere) {
    assert.ok(tx.wimmel.tiere[x] && tx.wimmel.rufe[x], x);
    for (const n of WIMMEL.paare[x] || [x]) for (const z of ['', '2']) assert.ok(WIMMEL_SZENE.bilder[n + z], n + z);
  }
  assert.ok(WIMMEL_SZENE.verstecke.length >= A.wimmelTiere.length * 2, 'genug Verstecke');
  for (const [n] of [...WIMMEL_SZENE.figuren, ...WIMMEL.laeufer]) assert.ok(WIMMEL_SZENE.bilder[n], n);
  for (const n of Object.keys(WIMMEL.takt)) assert.ok(WIMMEL_SZENE.bilder[n + '2'], n);
  assert.ok(da(WIMMEL.figuren) && da(WIMMEL.boden));
  assert.deepEqual(EVENT_WELT.arche.deko.filter((d) => d.laterne !== undefined).map((d) => d.laterne).sort(), Array.from({ length: A.laternen.anzahl }, (_, i) => i));
});

test('1.25.0 Tierpaare: nur gesuchte zählen, jedes einmal; übersteht Laden; nach dem Abholen Pause und ein Paar an Bord', () => {
  let s = frisch();
  const q = questArt(s, 'paare'), such = gesuchteTiere(q, A);
  assert.equal(new Set(such).size, 3);
  assert.equal(paarGefunden(s, A, A.wimmelTiere.find((x) => !such.includes(x))), false);
  assert.ok(paarGefunden(s, A, such[0])); assert.equal(paarGefunden(s, A, such[0]), false);
  s = eventStandPruefen(JSON.parse(JSON.stringify(s)), A, M, JETZT); eventQuestsSichern(s, A, M);
  assert.deepEqual(gesuchteTiere(questArt(s, 'paare'), A), such);
  assert.equal(questArt(s, 'paare').stand, 1);
  paarGefunden(s, A, such[1]); paarGefunden(s, A, such[2]);
  const i = s.lauf.quests.findIndex((x) => x.art === 'paare');
  assert.ok(eventQuestTruheOeffnen(s, A, M, i).sterne > 0);
  const neu = questArt(s, 'paare');
  assert.equal(neu.stand, 0); assert.ok(questPause(neu) > 19 * 60000 && questPause(neu) <= 20 * 60000);
  assert.equal(paarGefunden(s, A, gesuchteTiere(neu, A)[0]), false, 'in der Pause zählt nichts');
  assert.ok(paarGefunden(s, A, gesuchteTiere(neu, A)[0], Date.now() + 21 * 60000));
  assert.equal(paareAnBord(s), 1);
});

test('1.25.0 Laternen: schnelle Kette bringt immer mehr, zu langsam fängt bei 1 an; jede nur einmal', () => {
  const s = frisch(), nr = dunkleLaternen(questArt(s, 'laternen'), A, JETZT);
  assert.equal(nr.length, 5);
  assert.ok(nr.every((n) => n >= 0 && n < A.laternen.anzahl));
  const r = nr.slice(0, 3).map((n, i) => laterneAnzuenden(s, A, M, n, JETZT + i * 3000));
  assert.deepEqual(r.map((x) => x.kette), [1, 2, 3]);
  assert.ok(r[2].sterne > r[0].sterne);
  assert.equal(laterneAnzuenden(s, A, M, nr[0], JETZT + 9000), null);
  assert.equal(laterneAnzuenden(s, A, M, nr[3], JETZT + 60000).kette, 1);
  assert.equal(laterneAnzuenden(s, A, M, nr[4], JETZT + 61000).fertig, true);
});

test('1.25.0 Elefant und Arche-Truhe: 3 Kisten je Elefant, Truhe ab 6 Paaren und nur dann', () => {
  const s = frisch();
  assert.deepEqual([1, 2, 3, 4].map(() => kisteAbladen(s, A)), [false, false, true, false]);
  s.event.anBord = 5; assert.equal(archeTruheOeffnen(s, A, M), 0);
  s.event.anBord = 7; const vorher = s.event.gesammelt;
  assert.ok(archeTruheOeffnen(s, A, M) >= A.archeTruhe.sterneMin);
  assert.ok(s.event.gesammelt > vorher); assert.equal(paareAnBord(s), 1);
});

test('1.29.1 Laternen: auf jeder Bildschirmbreite stehen alle, sonst hängt die Quest bei 4/5 (Feedback #31)', () => {
  const K = KARTE_MASSE, laternen = EVENT_WELT.arche.deko.filter((d) => d.laterne !== undefined);
  for (let b = 300; b <= 1000; b++) { // Weg wie in js/ansicht/welt/aufbau.js
    const platz = b < K.engUnter ? K.platzProMinistryEng : K.platzProMinistry, schwung = Math.min(b / 2 - K.wegBreite / 2 - 4, wegSchwung(b, platz));
    const wegX = (y) => b / 2 + schwung * Math.cos((Math.PI * (y - K.wegScheitel)) / platz);
    for (const l of laternen) {
      const rand = dekoRand(l, wegX, b, Math.round(l.dy - l.block * platz));
      assert.ok(rand !== null && rand >= 0 && rand <= l.rand, `Laterne ${l.laterne} fehlt bei ${b} px`);
      if (b >= 402) assert.equal(rand, l.rand, 'wo Platz ist, bleibt sie stehen');
    }
    const deko = { ...laternen.find((l) => l.laterne === 7), laterne: undefined };
    if (b === 392) assert.equal(dekoRand(deko, wegX, b, Math.round(deko.dy - deko.block * platz)), null, 'andere Deko fällt auf dem Weg weiter weg');
  }
});
