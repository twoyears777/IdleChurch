// Tests für js/logik/rettung.js (ab 0.52.3): Spielstand-Kopien auf dem Gerät, Hilfsseite vor dem Spielstart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { standKopien, bessereKopien, rettungNoetig, rettungGesehen, kopieWiederherstellen, kopienNachUebernahme } from '../js/logik/rettung.js';
import { standUebernehmen, vorWolkeZurueckholen } from '../js/logik/speicher.js';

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

test('Nach dem Übernehmen: selbst gewählt/Tempo-Sperre → Kopien bleiben ohne Nachfrage; Admin → weg; sonst wie bisher', () => {
  const nachher = (gewaehlt, admin) => {
    const s = speicher(aktuell(28));
    assert.equal(standUebernehmen(kopie(17), kopie(28), s, gewaehlt), true);
    kopienNachUebernahme(gewaehlt, admin, s);
    return { fragt: rettungNoetig(s), kopien: standKopien(s).length - 1, zurueck: vorWolkeZurueckholen(s) };
  };
  assert.deepEqual(nachher(true, false), { fragt: false, kopien: 2, zurueck: false });
  assert.deepEqual(nachher(true, 'tempo'), { fragt: false, kopien: 2, zurueck: false });
  assert.deepEqual(nachher(true, 'admin'), { fragt: false, kopien: 0, zurueck: false });
  assert.deepEqual(nachher(false, false), { fragt: true, kopien: 2, zurueck: true });
});

test('Der Event-Lauf reicht Wahl und Admin-Eingriff beim Übernehmen weiter wie das Spiel', () => {
  for (const datei of ['main', 'event']) {
    const s = readFileSync(new URL(`../js/${datei}.js`, import.meta.url), 'utf8');
    assert.match(s, /uebernehmen\(\w+, gewaehlt = false, admin = false\)[\s\S]{0,200}, undefined, gewaehlt\)\) \{\s+kopienNachUebernahme\(gewaehlt, admin\);/);
  }
});

test('Speicher voll: Wiederherstellen schreibt Lauf und Dauerhaft nur zusammen, Stand und Kopie bleiben', () => {
  const start = { ...aktuell(1), idlechurch_vor_wolke: kopie(9, 5, { ministries: {}, neu: true }) };
  for (const tun of [(s) => kopieWiederherstellen(bessereKopien(s)[0], s), (s) => vorWolkeZurueckholen(s)]) {
    const s = speicher(start);
    const vorher = { ...s.daten };
    const setItem = s.setItem;
    s.setItem = (k, v) => { if (k === 'idlechurch_dauerhaft') throw new Error('voll'); setItem(k, v); };
    assert.equal(tun(s), false);
    assert.deepEqual(s.daten, vorher);
  }
});
