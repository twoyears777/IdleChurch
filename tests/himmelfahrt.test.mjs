// Minispiel „Himmelfahrt“ (ab 1.15.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HIMMELFAHRT as H } from '../js/inhalte/himmelfahrt.js';
import {
  himmelfahrtErgaenzen, laufStarten, laufSchritt, spurWechseln, laufAbschliessen, punkte, tempoFuer, abstandFuer, zoneFuer,
} from '../js/logik/himmelfahrt.js';

const laufen = (lauf, sek, dt = 1 / 60) => { for (let t = 0; t < sek && !lauf.vorbei; t += dt) laufSchritt(lauf, dt); };

test('Himmelfahrt: alte Spielstände bekommen einen leeren Stand, kaputte Werte werden 0', () => {
  const d = {};
  himmelfahrtErgaenzen(d);
  assert.deepEqual(d.himmelfahrt, { best: 0, laeufe: 0 });
  const k = { himmelfahrt: { best: 'x', laeufe: -3 } };
  himmelfahrtErgaenzen(k);
  assert.deepEqual(k.himmelfahrt, { best: 0, laeufe: 0 });
  const g = { himmelfahrt: { best: 412.9, laeufe: 7 } };
  himmelfahrtErgaenzen(g);
  assert.deepEqual(g.himmelfahrt, { best: 412, laeufe: 7 });
});

test('Himmelfahrt: gleiche Saat = gleicher Lauf', () => {
  const a = laufStarten(42), b = laufStarten(42);
  laufen(a, 20); laufen(b, 20);
  assert.deepEqual(a, b);
  const folge = (saat) => {
    const l = laufStarten(saat); l.leben = 1e9;
    const spuren = new Map();
    for (let i = 0; i < 60 * 30; i++) { laufSchritt(l, 1 / 60); for (const h of l.hindernisse) spuren.set(h.nr, h.spur); }
    return [...spuren.values()].join('');
  };
  assert.equal(folge(42), folge(42));
  assert.notEqual(folge(42), folge(43));
});

test('Himmelfahrt: Spurwechsel bleibt im Feld', () => {
  const l = laufStarten(1);
  assert.equal(l.spur, 1);
  assert.equal(spurWechseln(l, -1), true);
  assert.equal(spurWechseln(l, -1), false);
  assert.equal(l.spur, 0);
  spurWechseln(l, 1); spurWechseln(l, 1);
  assert.equal(spurWechseln(l, 1), false);
  assert.equal(l.spur, H.spuren - 1);
});

test('Himmelfahrt: Tempo steigt bis zum Höchstwert, Abstand sinkt bis zum kleinsten, Zonen wechseln', () => {
  assert.equal(tempoFuer(0), H.tempoStart);
  assert.ok(tempoFuer(500) > tempoFuer(0));
  assert.equal(tempoFuer(1e9), H.tempoMax);
  assert.equal(abstandFuer(0), H.abstandStart);
  assert.equal(abstandFuer(1e9), H.abstandMin);
  assert.equal(zoneFuer(0), 'himmel');
  assert.equal(zoneFuer(1e9), 'all');
});

test('Himmelfahrt: in jeder Welle bleibt eine Spur frei, Arten erst ab ihrer Höhe', () => {
  for (const saat of [1, 2, 3, 4, 5]) {
    const l = laufStarten(saat);
    l.leben = 1e9; // nie zu Ende, wir schauen nur auf die Wellen
    const wellen = new Map();
    for (let i = 0; i < 60 * 240; i++) {
      laufSchritt(l, 1 / 60);
      for (const h of l.hindernisse) {
        if (!wellen.has(h.nr)) {
          wellen.set(h.nr, h);
          const ab = H.arten.find((a) => a.id === h.art).ab;
          assert.ok(l.hoehe >= ab, `${h.art} schon bei ${l.hoehe} m`);
        }
      }
      // Hindernisse auf gleicher Höhe = eine Welle
      const jeY = new Map();
      for (const h of l.hindernisse) jeY.set(h.y.toFixed(6), (jeY.get(h.y.toFixed(6)) || 0) + 1);
      for (const n of jeY.values()) assert.ok(n < H.spuren, 'alle Spuren belegt');
    }
    assert.ok(l.hoehe > H.doppelAb);
  }
});

test('Himmelfahrt: wer stehen bleibt, wird getroffen – nach den Leben ist Schluss, Schonzeit schützt', () => {
  const l = laufStarten(7);
  let treffer = 0, letzter = -1, zeit = 0;
  while (!l.vorbei && zeit < 600) {
    const r = laufSchritt(l, 1 / 60);
    zeit += 1 / 60;
    if (r.treffer) {
      if (letzter >= 0) assert.ok(zeit - letzter >= H.schonSek - 0.02, 'Treffer in der Schonzeit');
      letzter = zeit; treffer += r.treffer;
    }
  }
  assert.equal(l.vorbei, true);
  assert.equal(treffer, H.leben);
  assert.equal(l.leben, 0);
  const hoehe = l.hoehe;
  laufSchritt(l, 1);
  assert.equal(l.hoehe, hoehe, 'nach dem Ende läuft nichts weiter');
  assert.equal(spurWechseln(l, 1), false);
});

test('Himmelfahrt: wer ausweicht, kommt weit (jede Welle ist schaffbar)', () => {
  const l = laufStarten(99);
  for (let i = 0; i < 60 * 180 && !l.vorbei; i++) {
    // nächstes Hindernis über der Figur anschauen und in eine freie Spur gehen
    const vor = l.hindernisse.filter((h) => h.y < H.figurY + H.trefferHalb).sort((a, b) => b.y - a.y);
    if (vor.length) {
      const y = vor[0].y;
      const belegt = new Set(vor.filter((h) => Math.abs(h.y - y) < 1e-6).map((h) => h.spur));
      if (belegt.has(l.spur)) {
        const ziel = [0, 1, 2].filter((s) => !belegt.has(s)).sort((a, b) => Math.abs(a - l.spur) - Math.abs(b - l.spur))[0];
        while (l.spur !== ziel) spurWechseln(l, Math.sign(ziel - l.spur));
      }
    }
    laufSchritt(l, 1 / 60);
  }
  assert.equal(l.vorbei, false);
  assert.equal(l.leben, H.leben);
  assert.ok(punkte(l) > 2500, `nur ${punkte(l)} m`);
});

test('Himmelfahrt: lange Pause zählt nur begrenzt, große Schritte springen nicht durch die Figur', () => {
  const l = laufStarten(5);
  laufSchritt(l, 60);
  assert.ok(l.hoehe <= H.pauseMaxSek * H.tempoMax * H.meterProFeld + 1e-9);
  assert.ok(H.schrittMaxSek * H.tempoMax < 2 * H.trefferHalb);
});

test('Himmelfahrt: Bestwert wird nur nach oben überschrieben, Läufe zählen', () => {
  const zustand = { dauerhaft: {} };
  const a = laufStarten(1); a.hoehe = 300.7;
  assert.deepEqual(laufAbschliessen(zustand, a), { hoehe: 300, best: 300, neuerBest: true });
  const b = laufStarten(1); b.hoehe = 120;
  assert.deepEqual(laufAbschliessen(zustand, b), { hoehe: 120, best: 300, neuerBest: false });
  assert.deepEqual(zustand.dauerhaft.himmelfahrt, { best: 300, laeufe: 2 });
});
