// Tests 1.34.0: drei weitere 48-h-Events nach Jona (Wunsch Lukas 30.12.2026: „jetzt machst du direkt noch 3 weitere events im
// anschluss nach dem gleichen prinzip mit jeweils neuem thema und quests“): Josef in Ägypten, Die Hochzeit zu Kana, Durchs Rote
// Meer – Termine im Takt 48 h Event / 24 h Pause, Werte wie Babel, Schalter aus, Texte, Bilder (3D per Skript, werkzeuge/<ordner>/),
// Welt, je zwei neue Minispiele (js/logik/minispiele.js), Truhe nach biblischen Zahlen (7 fette Jahre, 6 Steinkrüge, 10 Gebote).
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
import { TRAUM, KORN, KRUEGE, TANZ, MEER, WOLKE } from '../design/minispiele.js';
import { eventMinistries, neuerEventStand, eventStandPruefen, eventQuestsSichern, eventQuestTruheOeffnen } from '../js/logik/eventlauf.js';
import { paareAnBord, archeTruheOeffnen, questArt, questPause, SELBST_SPIELEN } from '../js/logik/archequests.js';
import {
  MINISPIEL_ARTEN, spielTempo, minispielTreffer, naehern, wischRichtung, traumFolge, traumTipp, kornSeite, giessen, krugWertung,
  krugTreffer, tanzWertung, welleZurueck,
} from '../js/logik/minispiele.js';

const da = (p) => existsSync(new URL(p, new URL('..', import.meta.url)));
const t = zeitMs;
const ids = (liste) => liste.map((e) => e.id);
const BABEL = eventFuer('babel-2026');
const NEU = [
  { id: 'josef-2027', bilder: 'josef', start: '2027-01-11T18:00:00+01:00', spiele: ['traum', 'korn'], truhe: 7, info: /7 fetten Jahren/, design: [TRAUM, KORN] },
  { id: 'kana-2027', bilder: 'kana', start: '2027-01-14T18:00:00+01:00', spiele: ['kruege', 'tanz'], truhe: 6, info: /6 Steinkrügen/, design: [KRUEGE, TANZ] },
  { id: 'rotesmeer-2027', bilder: 'rotesmeer', start: '2027-01-17T18:00:00+01:00', spiele: ['meer', 'wolke'], truhe: 10, info: /10 Geboten/, design: [MEER, WOLKE] },
];
const MINISPIEL_TEXTE = ['titel', 'stand', 'tipp', 'faktor', 'kombo', 'vorbeiTitel', 'vorbeiText', 'noten', 'summe', 'nochmal', 'zu', 'fertigTitel', 'fertigText', 'fertigKnopf', 'rufe'];
const EXTRA_TEXTE = {
  traum: ['duBist', 'falsch', 'zuLangsam', 'gedeutet'], korn: ['verpasst', 'falsch', 'maus', 'sack'],
  kruege: ['perfekt', 'gut', 'knapp', 'zuWenig', 'zuViel', 'ueber', 'wein'], tanz: ['perfekt', 'daneben', 'zuFrueh'],
  meer: ['zurueck', 'nass', 'fisch', 'gross'], wolke: ['wachtel', 'fels', 'dorn', 'schlange'],
};

test('1.34.0 Neue Events: Takt 48 h Event, 24 h Pause nach Jona, Werte und Rangliste wie Babel, Schalter aus', () => {
  let vorher = eventFuer('jona-2027');
  for (const n of NEU) {
    const E = eventFuer(n.id);
    assert.ok(E, n.id);
    assert.equal(E.bilder, n.bilder);
    assert.equal(t(E.start), t(n.start), n.id);
    assert.equal(t(E.ende) - t(E.start), 48 * 3600e3, n.id + ' 48 h');
    assert.equal(t(E.start) - t(vorher.ende), 24 * 3600e3, n.id + ' 24 h Pause');
    assert.equal(t(E.belohnungBis) - t(E.ende), 7 * 24 * 3600e3 - 18 * 3600e3, 'eine Woche abholbar (bis Mitternacht)');
    for (const f of ['bauenKosten', 'questTruhe', 'schlitten', 'belohnungen', 'abzeichen', 'kalender', 'truhe', 'charaktere', 'elefantKisten']) assert.deepEqual(E[f], BABEL[f], `${n.id}: ${f}`);
    assert.deepEqual(E.ministries.map((m) => m.bildVon), BABEL.ministries.map((m) => m.bildVon));
    assert.deepEqual(E.quests.map((q) => q.art), [n.spiele[0], 'schlitten', n.spiele[1]]);
    assert.equal(SCHALTER.voreinstellung[eventSchalter(n.id)], false);
    vorher = E;
  }
});

test('1.34.0 Truhe nach biblischen Zahlen (7 fette Jahre, 6 Steinkrüge, 10 Gebote), Ertrag je Quest wie Babel', () => {
  const jeQuest = BABEL.archeTruhe.sterneMinuten / BABEL.archeTruhe.paare;
  for (const n of NEU) {
    const E = eventFuer(n.id), M = eventMinistries(E), s = neuerEventStand(E, M, Date.now());
    assert.equal(E.archeTruhe.paare, n.truhe);
    assert.equal(E.archeTruhe.sterneMinuten / E.archeTruhe.paare, jeQuest, n.id);
    assert.equal(E.archeTruhe.sterneMin / E.archeTruhe.paare, 50, n.id);
    s.event.anBord = n.truhe - 1; assert.equal(archeTruheOeffnen(s, E, M), 0);
    s.event.anBord = n.truhe; assert.ok(archeTruheOeffnen(s, E, M) >= E.archeTruhe.sterneMin);
    assert.equal(paareAnBord(s), 0);
  }
});

test('1.34.0 Neue Events: ohne Schalter unsichtbar, mit Schalter angekündigt und genau 48 h offen', () => {
  testerSetzen(false);
  for (const n of NEU) {
    const E = eventFuer(n.id);
    assert.ok(!ids(angekuendigteEvents(t(E.ankuendigungAb) + 3600e3)).includes(n.id));
    assert.ok(!ids(laufendeEvents(t(E.start) + 3600e3)).includes(n.id));
    schalterSetzen({ [eventSchalter(n.id)]: true });
    assert.ok(!ids(angekuendigteEvents(t(E.ankuendigungAb) - 3600e3)).includes(n.id)); // ab 1.34.0: erst ab dem Ende des Vorgängers
    assert.equal(t(E.start) - t(E.ankuendigungAb), 24 * 3600e3);
    assert.ok(ids(angekuendigteEvents(t(E.ankuendigungAb) + 3600e3)).includes(n.id));
    assert.ok(!ids(laufendeEvents(t(E.start) - 60e3)).includes(n.id));
    assert.ok(ids(laufendeEvents(t(E.start) + 60e3)).includes(n.id));
    assert.ok(ids(laufendeEvents(t(E.ende) - 60e3)).includes(n.id));
    assert.ok(!ids(laufendeEvents(t(E.ende) + 60e3)).includes(n.id));
    schalterSetzen(null);
  }
});

test('1.34.0 Neue Events: Texte (alle Schlüssel von Babel), Minispiel-Texte, Quest-Titel', () => {
  const V = TEXTE.events['babel-2026'];
  for (const n of NEU) {
    const tx = TEXTE.events[n.id], E = eventFuer(n.id);
    assert.ok(tx, n.id);
    for (const k of Object.keys(V)) if (!['stapeln', 'fangen'].includes(k)) assert.ok(k in tx, `${n.id}: ${k}`);
    for (const k of Object.keys(V.arche)) assert.ok(k in tx.arche, 'arche.' + k);
    for (const k of Object.keys(V.info)) assert.ok(k in tx.info, 'info.' + k);
    for (const m of E.ministries) assert.ok(tx.ministries[m.id], m.id);
    for (const q of E.quests) assert.ok(tx.quests.titel[q.art], q.art);
    for (const art of n.spiele) {
      for (const k of [...MINISPIEL_TEXTE, ...EXTRA_TEXTE[art]]) assert.ok(tx[art][k], `${n.id}: ${art}.${k}`);
      assert.equal(typeof tx[art].stand(3, 10), 'string');
      assert.equal(typeof tx[art].vorbeiText(3, 10), 'string');
    }
    assert.match(tx.info.absaetze[1], n.info, 'Info nennt die biblische Zahl der Truhe');
  }
});

test('1.34.0 Neue Events: Bilder, Lichter, Deko und Minispiel-Bilder vorhanden', () => {
  for (const n of NEU) {
    const E = eventFuer(n.id), b = EVENT_BILDER[n.bilder];
    assert.ok(b, n.bilder);
    for (const f of [...b.dateien, 'ui/event.webp', 'ui/quest-paare.webp', 'ui/kiste.webp', 'ui/stand.webp', 'ui/truhe.webp', 'ui/truheauf.webp', ...n.spiele.map((a) => `ui/quest-${a}.webp`)]) assert.ok(da(b.ordner + f), `${n.bilder}: ${f}`);
    for (const m of E.ministries) for (const s of ['a', 'b']) assert.ok(da(`${b.ordner}lichter/${m.bildVon}-${s}.webp`), m.bildVon);
    for (const d of EVENT_WELT[n.bilder].deko) {
      assert.ok(da('assets/deko/' + d.bild), d.bild);
      if (d.anim) assert.ok(DEKO_GANZ.includes(d.anim.art) || ['rauch', 'flackern'].includes(d.anim.art), d.anim.art);
    }
    for (const D of n.design) for (const bild of Object.values(D.bilder(n.bilder))) assert.ok(da(bild), bild);
  }
});

// ---------- Minispiele ----------
test('1.34.0 Minispiele: alle sechs zum Selberspielen, Tempo wird bis vollNach schwerer und dann nicht mehr', () => {
  for (const n of NEU) for (const art of n.spiele) {
    assert.ok(MINISPIEL_ARTEN.includes(art) && SELBST_SPIELEN.includes(art), art);
    const W = eventFuer(n.id)[art];
    const a = spielTempo(W, 0), z = spielTempo(W, W.vollNach);
    for (const [k, [von, bis]] of Object.entries(W.tempo)) { assert.equal(a[k], von, `${art}.${k}`); assert.equal(z[k], bis); }
    assert.deepEqual(spielTempo(W, 999), z, 'nicht schwerer als voll');
  }
});

test('1.34.0 Minispiele: jeder Treffer zählt und bringt Währung, Combo bringt mehr, Ziel, Pause, übersteht Laden', () => {
  for (const n of NEU) {
    const E = eventFuer(n.id), M = eventMinistries(E), jetzt = Date.now();
    for (const art of n.spiele) {
      const s = neuerEventStand(E, M, jetzt); eventQuestsSichern(s, E, M);
      const q = questArt(s, art), vorher = s.event.gesammelt;
      const e1 = minispielTreffer(s, E, M, art, 1), e2 = minispielTreffer(s, E, M, art, 20);
      assert.ok(e1.sterne > 0 && e2.sterne > e1.sterne && e1.faktor === 1 && e2.faktor === 4, art);
      assert.ok(s.event.gesammelt > vorher);
      assert.equal(q.stand, 2);
      const sp = eventStandPruefen(JSON.parse(JSON.stringify(s)), E, M, jetzt); eventQuestsSichern(sp, E, M);
      assert.equal(questArt(sp, art).stand, 2, 'übersteht Laden');
      let r = null;
      for (let k = 3; k <= q.ziel; k++) r = minispielTreffer(s, E, M, art, k);
      assert.equal(r.fertig, true, art);
      assert.equal(minispielTreffer(s, E, M, art, 1), null, 'voll: nichts mehr');
      assert.ok(eventQuestTruheOeffnen(s, E, M, s.lauf.quests.indexOf(q)).sterne > 0);
      assert.ok(questPause(questArt(s, art)) > 19 * 60000, 'ruht 20 Min.');
      assert.ok(minispielTreffer(s, E, M, art, 1, Date.now() + 21 * 60000));
      assert.equal(paareAnBord(s), 1, 'ein Teil mehr für die Truhe');
    }
  }
});

test('1.34.0 Minispiele: Ertrag einer Quest-Runde ungefähr wie „Fang die Ziegel“', () => {
  const ziegel = BABEL.quests.find((q) => q.art === 'fangen').ziel * BABEL.fangen.minuten;
  for (const n of NEU) for (const art of n.spiele) {
    const E = eventFuer(n.id), W = E[art], minuten = E.quests.find((q) => q.art === art).ziel * W.minuten;
    assert.ok(minuten > ziegel * 0.8 && minuten < ziegel * 1.6, `${art}: ${minuten.toFixed(2)} Min. (Ziegel ${ziegel.toFixed(2)})`);
  }
});

test('1.34.0 Helfer: Nachlauf ohne Überschießen, Wischen nur waagrecht und lang genug', () => {
  assert.equal(naehern(0, 10, 5, 0.1), 5);
  assert.equal(naehern(0, 10, 50, 0.1), 10, 'nie über das Ziel');
  assert.equal(wischRichtung(-40, 5, 30), -1);
  assert.equal(wischRichtung(40, -5, 30), 1);
  assert.equal(wischRichtung(20, 0, 30), 0, 'zu kurz');
  assert.equal(wischRichtung(40, 45, 30), 0, 'eher senkrecht');
});

test('1.34.0 Träume deuten: Traum hat die Länge, nie zweimal dasselbe Bild hintereinander, Nachtippen in Reihenfolge', () => {
  let i = 0;
  const immerGleich = () => [0.1, 0.1, 0.6, 0.6, 0.9][i++ % 5];
  const f = traumFolge(4, 4, immerGleich);
  assert.equal(f.length, 4);
  for (let k = 1; k < f.length; k++) assert.notEqual(f[k], f[k - 1]);
  for (let k = 0; k < 50; k++) assert.ok(traumFolge(7, 4).every((x) => x >= 0 && x < 4));
  assert.deepEqual(traumTipp([2, 0, 3], 0, 2), { ok: true, fertig: false });
  assert.deepEqual(traumTipp([2, 0, 3], 1, 3), { ok: false, fertig: false });
  assert.deepEqual(traumTipp([2, 0, 3], 2, 3), { ok: true, fertig: true });
});

test('1.34.0 Kornkammer: volle Ähren und Säcke in den Speicher (links), dürre und Mäuse zur Kuh (rechts)', () => {
  assert.deepEqual(['voll', 'sack', 'duerr', 'maus'].map(kornSeite), [-1, -1, 1, 1]);
});

test('1.34.0 Krüge füllen: Gießen wird beim Halten schneller, Wertung an der goldenen Linie, Perfekt zählt doppelt', () => {
  const W = eventFuer('kana-2027').kruege, band = { mitte: 0.8, breite: 0.16 };
  const a = giessen(0, 0, 0.1, 0.4, W), b = giessen(0, 2, 0.1, 0.4, W);
  assert.ok(a > 0 && b > a, 'länger gehalten = schneller');
  assert.equal(krugWertung(0.8, band, W), 'perfekt');
  assert.equal(krugWertung(0.84, band, W), 'gut');
  assert.equal(krugWertung(0.87, band, W), 'knapp');
  assert.equal(krugWertung(0.6, band, W), 'wenig');
  assert.equal(krugWertung(0.95, band, W), 'viel');
  assert.equal(krugWertung(1.01, band, W), 'ueber');
  assert.deepEqual(['perfekt', 'gut', 'knapp', 'wenig', 'viel', 'ueber'].map(krugTreffer), [2, 1, 1, 0, 0, 0]);
});

test('1.34.0 Tanz mit!: Perfekt und Gut um die Linie (früh wie spät), sonst nichts', () => {
  const W = eventFuer('kana-2027').tanz;
  assert.equal(tanzWertung(0, W), 'perfekt');
  assert.equal(tanzWertung(-W.perfekt, W), 'perfekt');
  assert.equal(tanzWertung(W.gut - 0.01, W), 'gut');
  assert.equal(tanzWertung(-(W.gut - 0.01), W), 'gut');
  assert.equal(tanzWertung(W.gut + 0.05, W), null);
  assert.equal(tanzWertung(-(W.gut + 0.05), W), 'frueh', 'knapp zu früh verbraucht die Note (sonst schafft blindes Tippen alles)');
  assert.equal(tanzWertung(-(W.frueh + 0.05), W), null, 'weit zu früh zählt nicht');
  assert.ok(W.frueh - W.gut > 2 * W.gut * 0.7, 'Früh-Fenster breit genug gegen Dauertippen');
});

test('1.34.0 Teil das Meer!: nur nach außen gewischt drückt die Welle zurück', () => {
  assert.ok(welleZurueck(-1, -1) && welleZurueck(1, 1));
  assert.ok(!welleZurueck(-1, 1) && !welleZurueck(1, -1) && !welleZurueck(1, 0));
});

test('1.34.0 Prüfung: auch mit allen Schaltern an nie mehr als eine Ankündigung gleichzeitig (30.12. bis 20.1.)', () => {
  testerSetzen(false);
  schalterSetzen(Object.fromEntries(['babel-2026', 'david-2027', 'speisung-2027', 'jona-2027', 'josef-2027', 'kana-2027', 'rotesmeer-2027'].map((id) => [eventSchalter(id), true])));
  for (let z = t('2026-12-30T00:00:00+01:00'); z < t('2027-01-20T00:00:00+01:00'); z += 3600e3) {
    assert.ok(angekuendigteEvents(z).length <= 1, new Date(z).toISOString());
    assert.ok(laufendeEvents(z).length + angekuendigteEvents(z).length <= 1 || laufendeEvents(z).length === 0, new Date(z).toISOString());
  }
  schalterSetzen(null);
});
