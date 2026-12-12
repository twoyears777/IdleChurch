// Koop-Wochenrangliste mit Belohnung (ab 0.97.0, Wunsch Lukas 12.12.2026)
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { KOOP } from '../js/inhalte/koop.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { koopWochePruefen } from '../js/logik/koop.js';
import {
  wochenStaffel, wochenPreisePruefen, wocheAbgeholt, wocheVersuchMerken, wocheAntwort, wocheBelohnen, wocheMarkieren,
} from '../js/logik/koopwoche.js';
import { koopListeHtml } from '../js/ansicht/koop.js';

function spiel() {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 7).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
}
const zufallMit = (s = 1) => { let n = s; return () => ((n = (n * 9301 + 49297) % 233280) / 233280); };

test('Wochen-Belohnungen wie von Lukas: Platz 1–3 fest, danach Segen absteigend bis Platz 10', () => {
  assert.deepEqual(wochenStaffel(1), { bis: 1, segen: 250, silber: 3, episch: 1 });
  assert.deepEqual(wochenStaffel(2), { bis: 2, segen: 200, silber: 1, episch: 1 });
  assert.deepEqual(wochenStaffel(3), { bis: 3, segen: 150, silber: 0, episch: 1 });
  const segen = [4, 5, 6, 7, 8, 9, 10].map((p) => wochenStaffel(p).segen);
  assert.deepEqual(segen, [125, 110, 100, 90, 75, 60, 50]);
  for (let p = 4; p <= 10; p++) assert.equal(wochenStaffel(p).silber + wochenStaffel(p).episch, 0);
  assert.equal(wochenStaffel(11), null);
  assert.equal(wochenStaffel(0), null);
  assert.equal(KOOP.wochenBelohnungen.at(-1).bis, 10);
});

test('Server-Antworten werden geprüft', () => {
  assert.deepEqual(wochenPreisePruefen({ ok: true, offen: [{ woche: '2026-12-07', platz: 2 }, { woche: 'x', platz: 1 }, { woche: '2026-11-30', platz: 12 }] }),
    [{ woche: '2026-12-07', platz: 2 }]);
  assert.deepEqual(wochenPreisePruefen({ fehler: 'sitzung' }), []);
  const w = koopWochePruefen({ bis: 1765753200000, liste: [{ platz: 1, spieler_a: 'A', spieler_b: 'B', ms: 9000, ich: true }, { platz: 2 }] });
  assert.equal(w.bis, 1765753200000);
  assert.deepEqual(w.liste, [{ platz: 1, team: ['A', 'B'], ms: 9000, ich: true }]);
  assert.deepEqual(koopWochePruefen(null), { bis: 0, liste: [] });
});

test('Platz 1: 3 Silbertruhen + 1 epische Karte + 250 Segen, je Woche nur einmal', () => {
  const z = spiel();
  const vorher = z.dauerhaft.segen;
  const r = wocheBelohnen(z, '2026-12-07', 1, zufallMit());
  assert.equal(r.platz, 1);
  assert.equal(r.segen, 250);
  assert.equal(r.truhen, 3);
  assert.equal(z.dauerhaft.segen, vorher + 250);
  assert.ok(r.karten.reduce((s, k) => s + (k.anzahl || 1), 0) >= 1 + 3); // mind. epische + Truhen-Karten
  assert.ok(wocheAbgeholt(z, '2026-12-07'));
  assert.equal(wocheBelohnen(z, '2026-12-07', 1, zufallMit()), null);
  assert.equal(z.dauerhaft.segen, vorher + 250);
  // andere Woche geht wieder
  assert.equal(wocheBelohnen(z, '2026-12-14', 7, zufallMit()).segen, 90);
  assert.equal(wocheBelohnen(z, '2026-12-21', 11, zufallMit()), null);
});

test('Platz 4–10: nur Segen, keine Karten', () => {
  const z = spiel();
  const r = wocheBelohnen(z, '2026-12-07', 4, zufallMit());
  assert.deepEqual([r.segen, r.truhen, r.karten.length, r.spenden], [125, 0, 0, 0]);
});

test('Antwort verloren: nur gutschreiben, wenn dieses Gerät es versucht hat', () => {
  const z = spiel();
  assert.equal(wocheAntwort(z, '2026-12-07', { ok: true, platz: 1 }), 'geben');
  assert.equal(wocheAntwort(z, '2026-12-07', { fehler: 'abgeholt' }), 'markieren');
  wocheVersuchMerken(z, '2026-12-07');
  assert.equal(wocheAntwort(z, '2026-12-07', { fehler: 'abgeholt' }), 'geben');
  assert.equal(wocheAntwort(z, '2026-12-07', { fehler: 'platz' }), 'fehler');
  wocheMarkieren(z, '2026-12-14');
  assert.ok(wocheAbgeholt(z, '2026-12-14'));
});

test('Alte Spielstände bekommen leere Wochen-Listen, kaputte Einträge fliegen raus', () => {
  const z = spiel();
  delete z.dauerhaft.koopWochen;
  z.dauerhaft.koopWochenVersuch = ['2026-12-07', 5, 'quatsch'];
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.koopWochen, []);
  assert.deepEqual(z.dauerhaft.koopWochenVersuch, ['2026-12-07']);
});

test('Liste: Reiter Diese Woche | Bestzeit, Countdown und Belohnungs-Tabelle', () => {
  const woche = { status: 'fertig', bis: Date.now() + (26 * 3600 + 5 * 60) * 1000, liste: [{ platz: 1, team: ['Ben', 'Cleo'], ms: 4 * 3600e3, ich: true }] };
  const html = koopListeHtml({ art: 'woche', woche, bestzeit: null });
  assert.match(html, /data-koop-liste="woche"/);
  assert.match(html, /data-koop-liste="bestzeit"/);
  assert.match(html, /Endet in 1 T 2 Std/);
  assert.match(html, /Ben &amp; Cleo/);
  assert.match(html, /kw-truhe/);
  assert.match(html, />×3</);
  assert.match(html, />250</);
  assert.match(html, />10\.</);
  assert.match(koopListeHtml({ art: 'woche', woche: { status: 'fertig', bis: 0, liste: [] } }), /noch kein Sieg/);
  assert.match(koopListeHtml({ art: 'bestzeit', woche: null, bestzeit: { status: 'laedt', liste: [] } }), /wird geladen/);
  // alte Form (nur Bestzeit) geht weiter
  assert.match(koopListeHtml({ status: 'fertig', liste: [] }), /Noch keine Bestzeit/);
});

const SQL = (await import('node:fs')).readFileSync(new URL('../werkzeuge/sql/supabase-0.97.0-koop-woche.sql', import.meta.url), 'utf8');
test('SQL: Woche deutscher Zeit, 4 Wochen, Platz bis 10, nur Karte 2', () => {
  assert.match(SQL, /Europe\/Berlin/);
  assert.match(SQL, /generate_series\(1, 4\)/);
  assert.match(SQL, /interval '28 days'/);
  assert.match(SQL, /between 1 and 10/);
  assert.match(SQL, /v_platz > 10/);
  assert.match(SQL, /k\.karte = 2/);
  assert.equal(KOOP.wochenBelohnungen.length, 10);
});

test('koopWochenEnde: Montag 00:00 Berlin (Winter- und Sommerzeit, genau um Mitternacht nächste Woche)', async () => {
  const { koopWochenEnde } = await import('../js/logik/koop.js');
  const iso = (d) => new Date(koopWochenEnde(Date.parse(d))).toISOString();
  assert.equal(iso('2026-12-12T10:20:00Z'), '2026-12-13T23:00:00.000Z');
  assert.equal(iso('2026-12-13T22:59:00Z'), '2026-12-13T23:00:00.000Z');
  assert.equal(iso('2026-12-13T23:00:00Z'), '2026-12-20T23:00:00.000Z');
  assert.equal(iso('2026-07-05T21:30:00Z'), '2026-07-05T22:00:00.000Z');
});
