// Tests 1.33.0: drei neue 48-h-Events nach Babel (Wunsch Lukas 30.12.2026, Go „alles mit rein in 1.33.0“): David gegen Goliath,
// Die Speisung der 5000, Jona und der große Fisch – Termine im Takt 48 h Event / 24 h Pause, Werte wie Babel, Schalter aus,
// Texte, Bilder (3D per Skript, werkzeuge/<ordner>/), Welt, je zwei Minispiele (js/logik/minispiele.js), Truhe nach biblischen Zahlen.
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
import { SCHLEUDER, SCHAFE, BROT, SATT, LADUNG, TAUCHEN } from '../design/minispiele.js';
import { eventMinistries, neuerEventStand, eventStandPruefen, eventQuestsSichern, eventQuestTruheOeffnen } from '../js/logik/eventlauf.js';
import { paareAnBord, archeTruheOeffnen, questArt, questPause, SELBST_SPIELEN } from '../js/logik/archequests.js';
import {
  MINISPIEL_ARTEN, komboFaktor, spielTempo, minispielTreffer, streckeTrifftKreis, rechteckeUeberlappen, schleuderWurf, flugOrt,
  flucht, imTor, brichtNoch, brechen, rutschen, ueberladen, tauchen,
} from '../js/logik/minispiele.js';

const da = (p) => existsSync(new URL(p, new URL('..', import.meta.url)));
const t = zeitMs;
const ids = (liste) => liste.map((e) => e.id);
const BABEL = eventFuer('babel-2026');
const NEU = [
  { id: 'david-2027', bilder: 'david', start: '2027-01-02T18:00:00+01:00', spiele: ['schleuder', 'schafe'], truhe: 5, info: /5 Steinen/, design: [SCHLEUDER, SCHAFE] },
  { id: 'speisung-2027', bilder: 'speisung', start: '2027-01-05T18:00:00+01:00', spiele: ['brot', 'satt'], truhe: 7, info: /5 Broten und 2 Fischen/, design: [BROT, SATT] },
  { id: 'jona-2027', bilder: 'jona', start: '2027-01-08T18:00:00+01:00', spiele: ['ladung', 'tauchen'], truhe: 3, info: /3 Tagen/, design: [LADUNG, TAUCHEN] },
];
const MINISPIEL_TEXTE = ['titel', 'stand', 'tipp', 'faktor', 'kombo', 'vorbeiTitel', 'vorbeiText', 'noten', 'summe', 'nochmal', 'zu', 'fertigTitel', 'fertigText', 'fertigKnopf', 'rufe'];
const EXTRA_TEXTE = { schleuder: ['daneben', 'gold', 'goliath'], schafe: ['husch', 'loewe', 'baer'], brot: ['runter', 'stein', 'fisch'], satt: ['falsch', 'hungrig'], ladung: ['verstaut', 'zuSchwer', 'proviant'], tauchen: ['netz', 'fels', 'qualle'] };

test('1.33.0 Neue Events: Takt 48 h Event, 24 h Pause nach Babel, Werte und Rangliste wie Babel, Schalter aus', () => {
  let vorher = BABEL;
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
    assert.deepEqual(E.charaktere, [], 'kein eigener Charakter (Wahl Lukas: nur Look und Stimmung)');
    assert.equal(SCHALTER.voreinstellung[eventSchalter(n.id)], false);
    vorher = E;
  }
});

test('1.33.0 Truhe nach biblischen Zahlen (5 Steine, 5 Brote + 2 Fische, 3 Tage), Ertrag je Quest wie Babel', () => {
  const jeQuest = BABEL.archeTruhe.sterneMinuten / BABEL.archeTruhe.paare;
  for (const n of NEU) {
    const E = eventFuer(n.id), M = eventMinistries(E), s = neuerEventStand(E, M, Date.now());
    assert.equal(E.archeTruhe.paare, n.truhe);
    assert.equal(E.archeTruhe.sterneMinuten / E.archeTruhe.paare, jeQuest, n.id);
    s.event.anBord = n.truhe - 1; assert.equal(archeTruheOeffnen(s, E, M), 0);
    s.event.anBord = n.truhe; assert.ok(archeTruheOeffnen(s, E, M) >= E.archeTruhe.sterneMin);
    assert.equal(paareAnBord(s), 0);
  }
});

test('1.33.0 Neue Events: ohne Schalter unsichtbar, mit Schalter angekündigt und genau 48 h offen', () => {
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

test('1.33.0 Neue Events: Texte (alle Schlüssel von Babel), Minispiel-Texte, Quest-Titel', () => {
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

test('1.33.0 Neue Events: Bilder, Lichter, Deko und Minispiel-Bilder vorhanden', () => {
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
test('1.33.0 Minispiele: alle sechs zum Selberspielen, Combo-Faktor und Tempo wie bei „Fang die Ziegel“', () => {
  for (const a of MINISPIEL_ARTEN) assert.ok(SELBST_SPIELEN.includes(a), a);
  const W = { stufen: [0, 5, 10, 20] };
  assert.deepEqual([0, 1, 4, 5, 9, 10, 19, 20, 99].map((k) => komboFaktor(W, k)), [1, 1, 1, 2, 2, 3, 3, 4, 4]);
  for (const n of NEU) for (const art of n.spiele) {
    const W2 = eventFuer(n.id)[art];
    const a = spielTempo(W2, 0), z = spielTempo(W2, W2.vollNach);
    for (const [k, [von, bis]] of Object.entries(W2.tempo)) { assert.equal(a[k], von, `${art}.${k}`); assert.equal(z[k], bis); }
    assert.deepEqual(spielTempo(W2, 999), z, 'nicht schwerer als voll');
  }
});

test('1.33.0 Minispiele: jeder Treffer zählt und bringt Währung, Combo bringt mehr, Ziel, Pause, übersteht Laden', () => {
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
      const i = s.lauf.quests.indexOf(q);
      assert.ok(eventQuestTruheOeffnen(s, E, M, i).sterne > 0);
      assert.ok(questPause(questArt(s, art)) > 19 * 60000, 'ruht 20 Min.');
      assert.equal(minispielTreffer(s, E, M, art, 1), null, 'in der Pause zählt nichts');
      assert.ok(minispielTreffer(s, E, M, art, 1, Date.now() + 21 * 60000));
      assert.equal(paareAnBord(s), 1, 'ein Teil mehr für die Truhe');
    }
  }
  assert.equal(minispielTreffer(neuerEventStand(BABEL, eventMinistries(BABEL), Date.now()), BABEL, eventMinistries(BABEL), 'schleuder', 1), null, 'Babel hat kein Schleuder-Spiel');
});

test('1.33.0 Minispiele: Ertrag einer Quest-Runde ungefähr wie „Fang die Ziegel“ (Combo im Schnitt ×2)', () => {
  const ziegel = BABEL.quests.find((q) => q.art === 'fangen').ziel * BABEL.fangen.minuten;
  for (const n of NEU) for (const art of n.spiele) {
    const E = eventFuer(n.id), W = E[art], ziel = E.quests.find((q) => q.art === art).ziel;
    const minuten = ziel * W.minuten;
    assert.ok(minuten > ziegel * 0.8 && minuten < ziegel * 1.6, `${art}: ${minuten.toFixed(2)} Min. (Ziegel ${ziegel.toFixed(2)})`);
  }
});

test('1.33.0 Geometrie: Strecke trifft Kreis (auch zwischen zwei Bildern), Rechtecke', () => {
  assert.ok(streckeTrifftKreis({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 1 }, 2), 'mittendurch');
  assert.ok(!streckeTrifftKreis({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 5 }, 2));
  assert.ok(!streckeTrifftKreis({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 14, y: 0 }, 2), 'hinter dem Ende');
  assert.ok(streckeTrifftKreis({ x: 3, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 4 }, 2), 'Punkt');
  assert.ok(rechteckeUeberlappen({ x: 0, y: 0, b: 2, h: 2 }, { x: 1.5, y: 0, b: 2, h: 2 }));
  assert.ok(!rechteckeUeberlappen({ x: 0, y: 0, b: 2, h: 2 }, { x: 2.5, y: 0, b: 2, h: 2 }));
});

test('1.33.0 Schleuder: nach unten ziehen wirft nach oben, zu kurz oder nach oben gezogen wirft nicht, Bogen fällt zurück', () => {
  assert.equal(schleuderWurf(0, -50, 100, 500), null, 'nach oben gezogen');
  assert.equal(schleuderWurf(0, 5, 100, 500), null, 'zu kurz');
  const v = schleuderWurf(-30, 100, 100, 500);
  assert.ok(v.vy < 0 && v.vx > 0, 'nach oben, zur anderen Seite');
  assert.ok(Math.abs(Math.hypot(v.vx, v.vy) - 500) < 1e-6, 'voller Zug = volles Tempo');
  const halb = schleuderWurf(0, 50, 100, 500);
  assert.ok(Math.abs(Math.hypot(halb.vx, halb.vy) - 250) < 1e-6, 'halber Zug = halbes Tempo');
  const o = flugOrt(0, 0, { vx: 0, vy: -100 }, 100, 2);
  assert.equal(o.y, 0, 'nach 2 s wieder unten');
});

test('1.33.0 Schafe: fliehen vom Hirten weg (näher = schneller), Tor fängt nur in der Öffnung', () => {
  const nah = flucht(10, 0, 100), fern = flucht(90, 0, 100);
  assert.ok(nah.x > fern.x && fern.x > 0 && nah.y === 0);
  assert.deepEqual(flucht(150, 0, 100), { x: 0, y: 0 }, 'außer Reichweite');
  const tor = { x: 50, y: 10, b: 20, h: 10 };
  assert.ok(imTor(55, 12, tor) && !imTor(65, 12, tor) && !imTor(50, 20, tor));
});

test('1.33.0 Brot brechen: ganz → Hälften → Viertel, dann nicht mehr', () => {
  const ganz = { art: 'laib', gen: 0, von: 0, bis: 1 };
  const [a, b] = brechen(ganz);
  assert.deepEqual([a.von, a.bis, b.von, b.bis, a.gen], [0, 0.5, 0.5, 1, 1]);
  const viertel = brechen(a);
  assert.deepEqual(viertel.map((x) => [x.von, x.bis]), [[0, 0.25], [0.25, 0.5]]);
  assert.ok(brichtNoch(ganz, 2) && brichtNoch(a, 2) && !brichtNoch(viertel[0], 2));
});

test('1.33.0 Ladung: Kisten rutschen mit der Schräglage und bleiben an der Reling, zu viele kippen das Deck', () => {
  const W = eventFuer('jona-2027').ladung;
  let o = { x: 0, v: 0 };
  for (let i = 0; i < 200; i++) o = rutschen(o.x, o.v, 0.2, 0.05, W);
  assert.equal(o.x, 1, 'rechts an der Reling');
  o = rutschen(0.5, 0, -0.2, 0.05, W);
  assert.ok(o.v < 0, 'andere Neigung, andere Richtung');
  assert.ok(!ueberladen(W.maxAnDeck, W) && ueberladen(W.maxAnDeck + 1, W));
});

test('1.33.0 Tauch ab: halten = tiefer, loslassen = höher, bleibt im Wasser', () => {
  const W = eventFuer('jona-2027').tauchen;
  let o = { y: 0.5, v: 0 };
  for (let i = 0; i < 20; i++) o = tauchen(o.y, o.v, true, 0.05, W);
  assert.ok(o.y > 0.5);
  for (let i = 0; i < 200; i++) o = tauchen(o.y, o.v, true, 0.05, W);
  assert.equal(o.y, 1, 'Grund');
  for (let i = 0; i < 200; i++) o = tauchen(o.y, o.v, false, 0.05, W);
  assert.equal(o.y, 0, 'Oberfläche');
});
