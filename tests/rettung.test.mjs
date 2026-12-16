// Tests für js/logik/rettung.js (ab 0.52.3): Spielstand-Kopien auf dem Gerät, Hilfsseite vor dem Spielstart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standKopien, bessereKopien, rettungNoetig, rettungGesehen, kopieWiederherstellen } from '../js/logik/rettung.js';

function speicher(start = {}) {
  const daten = {};
  const sp = { getItem: (k) => (k in daten ? daten[k] : null), setItem: (k, v) => { daten[k] = String(v); }, removeItem: (k) => { delete daten[k]; }, daten };
  for (const [k, v] of Object.entries(start)) sp.setItem(k, JSON.stringify(v));
  return sp;
}
const d = (prestige) => ({ prestige, segen: 1, karten: {}, mitarbeiter: {} });
const kopie = (prestige, zuletzt = 5, lauf = { ministries: {} }) => ({ lauf, dauerhaft: d(prestige), zuletzt });
const aktuell = (prestige) => ({ idlechurch_dauerhaft: d(prestige), idlechurch_lauf: { ministries: {} }, idlechurch_zuletzt: 9 });

test('Rettung: ohne Speicher oder ohne bessere Kopie → nicht nötig', () => {
  assert.equal(rettungNoetig(null), false);
  assert.equal(rettungNoetig(speicher()), false);
  assert.equal(rettungNoetig(speicher({ ...aktuell(4), idlechurch_sicherung: kopie(4), idlechurch_vor_wolke: kopie(0) })), false);
});

test('Rettung: Kopie mit mehr Prestige → nötig; unvollständige Kopie zählt nicht', () => {
  assert.equal(rettungNoetig(speicher({ ...aktuell(0), idlechurch_vor_wolke: { ...kopie(4), geprueft: true } })), true);
  assert.equal(rettungNoetig(speicher({ ...aktuell(0), idlechurch_kaputt: { lauf: null, dauerhaft: d(4) } })), false);
  const sp = speicher({ ...aktuell(0), idlechurch_sicherung: kopie(2), idlechurch_vor_wolke: kopie(4) });
  assert.deepEqual(bessereKopien(sp).map((k) => k.key), ['idlechurch_sicherung', 'idlechurch_vor_wolke']);
  assert.equal(standKopien(sp)[0].aktuell, true);
});

test('Rettung: abgelehnt → nicht nochmal; neue bessere Kopie → wieder', () => {
  const sp = speicher({ ...aktuell(0), idlechurch_vor_wolke: kopie(4) });
  assert.equal(rettungGesehen(sp), true);
  assert.equal(JSON.parse(sp.getItem('idlechurch_vor_wolke')).geprueft, true, 'abgelehnt → kein automatisches Zurückholen');
  assert.equal(rettungNoetig(sp), false);
  sp.setItem('idlechurch_sicherung', JSON.stringify(kopie(5, 77)));
  assert.equal(rettungNoetig(sp), true);
});

test('Rettung: wiederherstellen schreibt Stand, hebt den alten auf, danach nicht mehr nötig', () => {
  const sp = speicher({ ...aktuell(0), idlechurch_vor_wolke: kopie(4) });
  assert.equal(kopieWiederherstellen(bessereKopien(sp)[0], sp, 1234), true);
  assert.equal(JSON.parse(sp.getItem('idlechurch_dauerhaft')).prestige, 4);
  assert.equal(JSON.parse(sp.getItem('idlechurch_zuletzt')), 1234);
  assert.equal(JSON.parse(sp.getItem('idlechurch_rettung_vorher')).dauerhaft.prestige, 0);
  assert.equal(JSON.parse(sp.getItem('idlechurch_vor_wolke')).geprueft, true);
  assert.equal(rettungNoetig(sp), false);
  assert.equal(kopieWiederherstellen({ lauf: null, dauerhaft: d(9) }, sp), false);
});

test('1.5.4: kopienLoeschen entfernt alle Kopien, der aktuelle Stand bleibt, Hilfsseite kommt nicht mehr', async () => {
  const { kopienLoeschen } = await import('../js/logik/rettung.js');
  const alt = { lauf: { ministries: {} }, dauerhaft: { prestige: 28 }, zuletzt: 5 };
  const s = speicher({
    idlechurch_dauerhaft: { prestige: 17 }, idlechurch_lauf: { ministries: {} }, idlechurch_zuletzt: 9,
    idlechurch_sicherung: alt, idlechurch_vor_wolke: alt,
    idlechurch_tage: [{ tag: '2026-12-16', ...alt }],
  });
  assert.equal(rettungNoetig(s), true);
  assert.equal(kopienLoeschen(s), true);
  assert.equal(rettungNoetig(s), false);
  assert.deepEqual(standKopien(s).map((k) => k.key), ['idlechurch_dauerhaft']);
  assert.equal(JSON.parse(s.getItem('idlechurch_dauerhaft')).prestige, 17);
});
