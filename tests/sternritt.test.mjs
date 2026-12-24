// Minispiel „Dem Stern nach“ (ab 1.24.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STERNRITT as R } from '../js/inhalte/sternritt.js';
import { HEILIGENACHT } from '../js/inhalte/heiligenacht.js';
import { SOUNDS } from '../design/klang.js';
import { ASSETS } from '../design/assets.js';
import { rittStarten, rittSchritt, tippen, loslassen, streckeBauen, sterneAlle, wertung, spurHoehe, tempoJetzt, etappe } from '../js/logik/sternritt.js';

const HINDERNIS = (d) => !!R.hindernisse[d.art];
// Einfacher Spieler: springt so, dass die Mitte des Sprungs über dem Hindernis liegt; im Flug folgt er den Sternen. spaet = Sekunden Verzug
function spielen(id, { spaet = 0, dt = 1 / 60, springt = true } = {}) {
  const l = rittStarten(id);
  let treffer = 0, geplant = null;
  for (let t = 0; t < 120 && !l.vorbei; t += dt) {
    const v = tempoJetzt(l), vorn = l.dinge.find((d) => HINDERNIS(d) && !d.weg && d.x > l.x - 0.05);
    if (l.flug > 0) {
      const s = l.dinge.find((d) => d.art === 'stern' && !d.weg && d.x > l.x + 0.15);
      if (s && l.y + l.vy * 0.12 < s.y - R.figurMitte) l.halten = true; else loslassen(l);
    } else if (springt) {
      const bogen = l.dinge.find((d) => d.art === 'stern' && !d.weg && d.x > l.x && d.y > R.figurMitte + 0.4);
      const ziel = vorn && (!bogen || vorn.x < bogen.x + 1.2) ? vorn : null;
      if (ziel && l.amBoden && geplant !== ziel.nr) {
        const bisMitte = R.sprung.sek / 2 * (ziel.hoch ? 1 + R.sprung.zweiter : 1) - spaet;
        if (ziel.x - l.x <= v * bisMitte) { tippen(l); loslassen(l); geplant = ziel.nr; }
      } else if (ziel?.hoch && geplant === ziel.nr && l.spruenge === 1 && l.vy <= 0) { tippen(l); loslassen(l); }
      else if (!ziel && bogen && l.amBoden && bogen.x - l.x <= v * R.sprung.sek * 0.19) { tippen(l); loslassen(l); }
    }
    if (rittSchritt(l, dt).treffer) treffer += 1;
  }
  return { l, treffer };
}

test('Sternritt: jede Etappe gehört zu einem Weisen, Bilder und Töne sind da', () => {
  assert.deepEqual(R.etappen.map((e) => e.id), HEILIGENACHT.weise.map((w) => w.id));
  for (const b of ['kamel1', 'kamel2', 'kamel3', 'palme', 'zelt', 'ziel', ...Object.keys(R.hindernisse)]) {
    assert.ok(existsSync(new URL('../' + ASSETS.heiligenacht('ritt-' + b), import.meta.url)), b);
  }
  for (const n of ['rittStern1', 'rittStern5', 'rittGanz', 'rittSprung', 'rittTreffer', 'rittFlug']) assert.ok(SOUNDS[n], n);
});

test('Sternritt: gleiche Etappe = gleiche Strecke, Abstände reichen für Landen und neuen Absprung', () => {
  for (const e of R.etappen) {
    assert.deepEqual(streckeBauen(e), streckeBauen(e));
    const h = streckeBauen(e).filter(HINDERNIS);
    assert.ok(h.length >= 8, `${e.id}: ${h.length} Hindernisse`);
    for (let i = 1; i < h.length; i++) assert.ok(h[i].x - h[i - 1].x >= e.tempo[0] * R.sprung.sek, `${e.id}: ${h[i - 1].x} → ${h[i].x}`);
    assert.ok(h.at(-1).x < e.laenge - 2);
  }
});

test('Sternritt: jede Etappe ist ohne Treffer zu schaffen, auch etwas zu früh oder zu spät und bei 120 Hz', () => {
  for (const e of R.etappen) {
    for (const o of [{}, { spaet: 0.07 }, { spaet: -0.07 }, { dt: 1 / 120 }, { dt: 1 / 30 }]) {
      const { l, treffer } = spielen(e.id, o);
      assert.equal(treffer, 0, `${e.id} ${JSON.stringify(o)}`);
      assert.equal(l.geschafft, true, e.id);
    }
    const { l } = spielen(e.id);
    assert.equal(wertung(e.id, l.sterne), 3, `${e.id}: ${l.sterne}/${l.alle}`);
  }
});

test('Sternritt: ohne Springen ist nach den Leben Schluss; Trost-Leben nach Fehlversuchen', () => {
  const { l, treffer } = spielen('weiser1', { springt: false });
  assert.equal(treffer, R.leben);
  assert.equal(l.geschafft, false);
  assert.equal(rittStarten('weiser1', 1).leben, R.leben + 1);
  assert.equal(rittStarten('weiser1', 9).leben, R.leben + R.trostLeben);
  assert.equal(rittStarten('quatsch'), null);
});

test('Sternritt: höchstens zwei Sprünge in der Luft, früher Tipp zählt bei der Landung', () => {
  const l = rittStarten('weiser1');
  assert.equal(tippen(l), 1);
  rittSchritt(l, 0.1);
  assert.equal(tippen(l), 2);
  rittSchritt(l, 0.1);
  assert.equal(tippen(l), 0);
  const m = rittStarten('weiser1');
  tippen(m); rittSchritt(m, 0.2); tippen(m);
  while (m.vy > -5) rittSchritt(m, 1 / 120);
  while (m.y > 0.2) rittSchritt(m, 1 / 120);
  tippen(m);
  let sprung = 0;
  for (let i = 0; i < 20; i++) sprung ||= rittSchritt(m, 1 / 120).sprung;
  assert.equal(sprung, 1);
});

test('Sternritt: die Kamele dahinter gehen dieselbe Spur, Wertung nach Anteil der Sterne', () => {
  const l = rittStarten('weiser1');
  for (let i = 0; i < 60; i++) rittSchritt(l, 1 / 60);
  const x = l.x; tippen(l);
  for (let i = 0; i < 20; i++) rittSchritt(l, 1 / 60);
  const hoehe = l.y, hier = l.x;
  for (let i = 0; i < 20; i++) rittSchritt(l, 1 / 60);
  assert.ok(Math.abs(spurHoehe(l, hier) - hoehe) < 0.02);
  assert.ok(spurHoehe(l, x - 0.1) < 0.01);
  const alle = sterneAlle('weiser2');
  assert.deepEqual([undefined, 0, Math.ceil(alle * 0.6), alle].map((n) => wertung('weiser2', n)), [0, 1, 2, 3]);
  assert.ok(etappe('weiser2').flug);
});
