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
          const a = [...H.arten, H.leiter].find((x) => x.id === h.art);
          if (a) {
            assert.ok(l.hoehe >= a.ab, `${h.art} schon bei ${l.hoehe} m`);
            if (a.bis !== undefined) assert.ok(l.hoehe < a.bis + 5, `${h.art} noch bei ${l.hoehe} m`);
          } else assert.equal(h.gut, true, `unbekannte Art ${h.art}`);
        }
      }
      // Hindernisse auf gleicher Höhe = eine Welle
      const jeY = new Map();
      for (const h of l.hindernisse.filter((x) => !x.gut)) jeY.set(h.y.toFixed(6), (jeY.get(h.y.toFixed(6)) || 0) + 1);
      // neben der Leiter ist nie etwas anderes im Weg
      for (const lt of l.hindernisse.filter((x) => x.halb)) {
        for (const h of l.hindernisse) if (h !== lt && !h.gut) assert.ok(Math.abs(h.y - lt.y) > lt.halb, 'Hindernis neben der Leiter');
      }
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
    const vor = l.hindernisse.filter((h) => !h.gut && h.y - h.halb < H.figurY + H.trefferHalb).sort((a, b) => (b.y + b.halb) - (a.y + a.halb));
    if (vor.length) {
      const y = vor[0].y + vor[0].halb;
      const belegt = new Set(vor.filter((h) => Math.abs(h.y + h.halb - y) < 1e-6).map((h) => h.spur));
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

test('Himmelfahrt: Taube gibt einen Treffer zurück (nie mehr als am Anfang), Feuerzunge gibt Bonus-Meter', () => {
  const S = H.sammeln;
  const mit = (art, leben) => {
    const l = laufStarten(1);
    l.leben = leben; l.bisWelle = 99;
    l.hindernisse.push({ nr: 1, spur: l.spur, y: H.figurY - 0.01, art, halb: 0, gut: true });
    const r = laufSchritt(l, 1 / 60);
    return { l, r };
  };
  const t = mit(S.taube.id, 1);
  assert.deepEqual(t.r.gesammelt, [S.taube.id]);
  assert.equal(t.l.leben, 2);
  assert.equal(t.r.treffer, 0);
  assert.equal(mit(S.taube.id, H.leben).l.leben, H.leben);
  const f = mit(S.feuer.id, H.leben);
  assert.equal(f.l.bonus, S.feuer.bonusMeter);
  assert.equal(punkte(f.l), Math.floor(f.l.hoehe + S.feuer.bonusMeter));
  assert.equal(f.l.hindernisse.length, 0);
  // in der anderen Spur wird nichts eingesammelt
  const l = laufStarten(1); l.bisWelle = 99;
  l.hindernisse.push({ nr: 1, spur: 0, y: H.figurY, art: S.feuer.id, halb: 0, gut: true });
  assert.deepEqual(laufSchritt(l, 1 / 60).gesammelt, []);
});

test('Himmelfahrt: die Leiter trifft über ihre ganze Länge, bleibt stehen und kommt nur in ihrem Höhenbereich', () => {
  const l = laufStarten(1); l.bisWelle = 99;
  l.hindernisse.push({ nr: 1, spur: l.spur, y: H.figurY - H.leiter.halb, art: H.leiter.id, halb: H.leiter.halb, gut: false });
  const r = laufSchritt(l, 1 / 60);
  assert.equal(r.treffer, 1);
  assert.equal(l.hindernisse.length, 1);
  assert.ok(H.schonSek * H.tempoStart * H.bremsFaktor > 0, 'Schonzeit vorhanden');
  // es kommen wirklich Leitern, Tauben und Feuerzungen vor
  const gesehen = new Set();
  for (const saat of [1, 2, 3]) {
    const x = laufStarten(saat); x.leben = H.leben - 1; // ein Treffer fehlt → auch Tauben kommen
    for (let i = 0; i < 60 * 300; i++) { laufSchritt(x, 1 / 60); x.leben = H.leben - 1; for (const h of x.hindernisse) gesehen.add(h.art); }
  }
  for (const art of [H.leiter.id, H.sammeln.taube.id, H.sammeln.feuer.id, ...H.arten.map((a) => a.id)]) assert.ok(gesehen.has(art), `${art} kam nie`);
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

// ab 1.16.0: Segen-Preise der Rangliste (Hinweis im Fenster bis zur Stichzeit; Auszahlung auf dem Server)
test('Himmelfahrt: Preise laufen bis 31.12.2026 18 Uhr, Staffel lückenlos und absteigend', async () => {
  const { belohnungStand } = await import('../js/logik/himmelfahrt.js');
  const bis = Date.parse('2026-12-31T17:00:00Z');
  assert.equal(belohnungStand(bis - 1).bis, bis);
  assert.equal(belohnungStand(bis), null);
  assert.equal(belohnungStand(bis - 1, { belohnung: null }), null);
  const p = H.belohnung.plaetze;
  assert.deepEqual(p.slice(0, 3).map((s) => s.segen), [867, 667, 567]);
  p.forEach((s, i) => {
    assert.equal(s.von, i ? p[i - 1].bis + 1 : 1);
    assert.ok(s.bis >= s.von && (!i || s.segen < p[i - 1].segen));
  });
  assert.equal(p.at(-1).bis, 10);
});

test('Himmelfahrt: SQL-Auszahlung nennt dieselben Beträge wie das Spiel', async () => {
  const { readFileSync } = await import('node:fs');
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.16.0-himmelfahrt-preise.sql', import.meta.url), 'utf8');
  const fall = sql.slice(sql.indexOf('case when platz = 1'), sql.indexOf('as segen'));
  assert.deepEqual([...fall.matchAll(/then (\d+)|else (\d+)/g)].map((m) => Number(m[1] || m[2])), H.belohnung.plaetze.map((s) => s.segen));
});

test('Himmelfahrt: Höhe bleibt ohne Antwort zum Nachsenden offen, abgelehnte Werte nicht', async () => {
  const { hoeheVormerken, hoeheOffen, hoeheAntwort } = await import('../js/logik/himmelfahrt.js');
  const z = { dauerhaft: {} };
  hoeheVormerken(z, 300);
  hoeheAntwort(z, 300, null);
  hoeheAntwort(z, 300, { fehler: 'sitzung' });
  himmelfahrtErgaenzen(z.dauerhaft);
  assert.equal(hoeheOffen(z), 300);
  hoeheVormerken(z, 120);
  assert.equal(hoeheOffen(z), 300, 'die beste offene Höhe zählt');
  hoeheVormerken(z, 500);
  hoeheAntwort(z, 300, { ok: true });
  assert.equal(hoeheOffen(z), 500, 'während des Sendens kam eine bessere dazu');
  hoeheAntwort(z, 500, { ok: true });
  assert.equal(hoeheOffen(z), 0);
  hoeheVormerken(z, 25000);
  hoeheAntwort(z, 25000, { fehler: 'wert' });
  assert.deepEqual(z.dauerhaft.himmelfahrt, { best: 0, laeufe: 0 });
});
