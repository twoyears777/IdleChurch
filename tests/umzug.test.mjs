// Tests: Umzug auf idlechurch.de (ab 1.9.0) – Regeln in js/logik/umzug.js, Einspielen in js/system/umzug.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hostArt, codeSauber, codeGueltig, codeAnzeigen, paketBauen, paketLesen, standInfo, importEntscheiden, neuerLink,
  codeAusAdresse, plattform, altBildschirm, neuBildschirm, manifestMitCode, ausAppLink, dankFaellig,
} from '../js/logik/umzug.js';
import { UMZUG } from '../js/inhalte/umzug.js';
import { TEXTE } from '../js/inhalte/texte.js';

class Speicher {
  constructor(daten = {}) { this.d = { ...daten }; }
  get length() { return Object.keys(this.d).length; }
  key(i) { return Object.keys(this.d)[i] ?? null; }
  getItem(k) { return k in this.d ? this.d[k] : null; }
  setItem(k, v) { this.d[k] = String(v); }
  removeItem(k) { delete this.d[k]; }
}

test('Umzug: Adressen erkennen', () => {
  assert.equal(hostArt('twoyears777.github.io'), 'alt');
  assert.equal(hostArt('idlechurch.de'), 'neu');
  assert.equal(hostArt('www.idlechurch.de'), 'neu');
  assert.equal(hostArt('localhost'), null);
});

test('Umzug: Code säubern, prüfen, anzeigen', () => {
  assert.equal(codeSauber(' k7mp-42qx '), 'K7MP42QX');
  assert.ok(codeGueltig('k7mp-42qx'));
  assert.ok(!codeGueltig('K7MP42Q'), 'zu kurz');
  assert.ok(!codeGueltig('K7MP42Q0'), '0 gibt es nicht');
  assert.ok(!codeGueltig('K7MP42QI'), 'I gibt es nicht');
  assert.equal(codeAnzeigen('k7mp42qx'), 'K7MP-42QX');
});

test('Umzug: Paket nimmt alle idlechurch_-Einträge mit, ohne eigene Merker', () => {
  const text = paketBauen([
    ['idlechurch_dauerhaft', '{"prestige":5}'], ['idlechurch_konto', '{"token":"x"}'], ['idlechurch_tage', '[]'],
    ['idlechurch_umzug_alt', '{}'], ['fremd', 'x'], ['idlechurch_event_weihnachten-2026', '{}'],
  ], 123);
  const p = paketLesen(text);
  assert.equal(p.zeit, 123);
  assert.deepEqual(Object.keys(p.eintraege).sort(), ['idlechurch_dauerhaft', 'idlechurch_event_weihnachten-2026', 'idlechurch_konto', 'idlechurch_tage']);
  assert.equal(paketBauen([['fremd', 'x']]), null);
});

test('Umzug: zu großes Paket lässt Sicherungen zurück, Spielstand bleibt', () => {
  const u = { ...UMZUG, maxZeichen: 500 };
  const text = paketBauen([['idlechurch_dauerhaft', '{"prestige":5}'], ['idlechurch_tage', 'x'.repeat(600)], ['idlechurch_sicherung', 'y'.repeat(100)]], 1, u);
  const p = paketLesen(text);
  assert.ok(p.eintraege.idlechurch_dauerhaft);
  assert.ok(!('idlechurch_tage' in p.eintraege));
  assert.ok(!('idlechurch_sicherung' in p.eintraege));
  assert.equal(paketBauen([['idlechurch_dauerhaft', 'z'.repeat(600)]], 1, u), null, 'Spielstand allein zu groß');
});

test('Umzug: kaputte Pakete werden abgelehnt', () => {
  assert.equal(paketLesen('kein json'), null);
  assert.equal(paketLesen('{"v":99,"eintraege":{}}'), null);
  assert.equal(paketLesen('{"v":1,"eintraege":{"fremd":"x"}}'), null);
  assert.equal(paketLesen('{"v":1,"eintraege":{"idlechurch_a":5}}'), null, 'Werte müssen Text sein');
});

test('Umzug: Stand vergleichen', () => {
  const mit = standInfo({ idlechurch_dauerhaft: '{"prestige":7}', idlechurch_zuletzt: '100', idlechurch_konto: '{"benutzername":"max"}' });
  assert.deepEqual(mit, { da: true, prestige: 7, zuletzt: 100, konto: 'max' });
  assert.equal(importEntscheiden(standInfo({}), mit), 'bestaetigen', 'mit Konto nie ungefragt');
  assert.equal(importEntscheiden(standInfo({}), { ...mit, konto: null }), 'uebernehmen');
  assert.equal(importEntscheiden(mit, mit), 'gleich');
  assert.equal(importEntscheiden(standInfo({ idlechurch_dauerhaft: '{"prestige":0}' }), mit), 'fragen');
});

test('Umzug: Link zur neuen Adresse behält QR-Code und Teilen-Kennzeichen', () => {
  assert.equal(neuerLink('k7mp42qx'), 'https://idlechurch.de/?umzug=K7MP42QX');
  assert.equal(neuerLink('K7MP42QX', '?code=jugendkreis&umzug=ALT'), 'https://idlechurch.de/?code=jugendkreis&umzug=K7MP42QX');
  assert.equal(neuerLink(null, ''), 'https://idlechurch.de/');
  assert.equal(codeAusAdresse('?umzug=k7mp42qx'), 'K7MP42QX');
  assert.equal(codeAusAdresse('', '#umzug=K7MP-42QX'), 'K7MP42QX');
  assert.equal(codeAusAdresse('?umzug=quatsch'), null);
});

test('Umzug: Gerät erkennen', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  assert.equal(plattform(iphone), 'ios-safari');
  assert.equal(plattform(iphone.replace('Version/18.0', 'CriOS/120.0')), 'ios-anders');
  assert.equal(plattform(iphone + ' Instagram 300.0'), 'ios-anders');
  assert.equal(plattform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', 5), 'ios-safari', 'iPad');
  assert.equal(plattform('Mozilla/5.0 (Linux; Android 14; SM-A165F) Chrome/120.0 Mobile Safari/537.36'), 'android');
  assert.equal(plattform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), 'computer');
});

test('Umzug: welcher Bildschirm auf der alten Adresse', () => {
  assert.equal(altBildschirm(null, 0), 'ankuendigung');
  assert.equal(altBildschirm({ spaeterBis: 100 }, 50), null, 'Später läuft noch');
  assert.equal(altBildschirm({ spaeterBis: 100 }, 50, true), 'ankuendigung', 'Pflicht: kein Später');
  assert.equal(altBildschirm({ spaeterBis: 100 }, 150), 'ankuendigung');
  assert.equal(altBildschirm({ abgeholt: true }, 0), 'fast', 'nur abgeholt (z. B. Fenster über der App) ist noch nicht geschafft');
  assert.equal(altBildschirm({ abgeholt: true, angekommen: true }, 0), 'umgezogen');
  assert.equal(altBildschirm({ abgeholt: true, angekommen: true, spaeterBis: 100 }, 50), null, 'hier weiterspielen gewählt');
  assert.equal(altBildschirm(null, 0, false, false), 'leer', 'nichts mitzunehmen');
  assert.equal(altBildschirm({ code: 'X', abgeholt: true }, 0, false, false), 'fast', 'Merker zählt vor leerem Speicher');
});

test('Umzug 1.9.2: Link aus der alten App (?aus=app) und Dankeschön', () => {
  assert.equal(neuerLink('k7mp42qx', '?aus=app', UMZUG, true), 'https://idlechurch.de/?umzug=K7MP42QX&aus=app');
  assert.equal(neuerLink('k7mp42qx', '?aus=app&code=x'), 'https://idlechurch.de/?code=x&umzug=K7MP42QX', 'aus=app fällt sonst weg');
  assert.equal(ausAppLink('?umzug=K7MP42QX&aus=app'), true);
  assert.equal(ausAppLink('?umzug=K7MP42QX'), false);
  assert.equal(dankFaellig({ importiert: 1 }, { segen: 3 }), UMZUG.dankSegen);
  assert.equal(UMZUG.dankSegen, 50);
  assert.equal(dankFaellig(null, { segen: 3 }), 0, 'ohne Import kein Dank');
  assert.equal(dankFaellig({ importiert: 1, neu: true }, {}), 0);
  assert.equal(dankFaellig({ importiert: 1, dank: true }, {}), 0, 'Gerät hatte den Dank schon');
  assert.equal(dankFaellig({ importiert: 1 }, { umzugDank: true }), 0, 'Spielstand hatte den Dank schon');
  assert.equal(dankFaellig({ importiert: 1 }, null), 0);
});

test('Umzug: welcher Bildschirm auf der neuen Adresse', () => {
  assert.equal(neuBildschirm(null, false), null);
  assert.equal(neuBildschirm({ importiert: 1 }, false), 'installieren');
  assert.equal(neuBildschirm({ importiert: 1 }, true), 'geschafft');
  assert.equal(neuBildschirm({ importiert: 1, fertig: true }, true), null);
});

test('Umzug: Manifest mit Code im Start-Link', () => {
  const m = manifestMitCode({ name: 'Idle Church', start_url: './', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] }, 'K7MP42QX');
  assert.equal(m.start_url, 'https://idlechurch.de/?umzug=K7MP42QX');
  assert.equal(m.icons[0].src, 'https://idlechurch.de/icons/icon-192.png');
  assert.equal(m.name, 'Idle Church');
});

test('Umzug: Einspielen ersetzt den Gerätestand und hebt den alten auf', async () => {
  const { einspielen, speicherEintraege } = await import('../js/system/umzug.js');
  const sp = new Speicher({ idlechurch_dauerhaft: '{"prestige":1}', idlechurch_lauf: '{}', idlechurch_zuletzt: '5', idlechurch_modus: 'koop', andere_app: 'x' });
  const ok = einspielen({ idlechurch_dauerhaft: '{"prestige":9}', idlechurch_lauf: '{"a":1}', idlechurch_konto: '{"token":"t"}' }, 'K7MP42QX', 77, sp);
  assert.ok(ok);
  assert.equal(sp.getItem('idlechurch_dauerhaft'), '{"prestige":9}');
  assert.equal(sp.getItem('idlechurch_modus'), null, 'alte Einträge weg');
  assert.equal(sp.getItem('andere_app'), 'x', 'fremde Einträge bleiben');
  assert.deepEqual(JSON.parse(sp.getItem('idlechurch_rettung_vorher')).dauerhaft, { prestige: 1 });
  assert.deepEqual(JSON.parse(sp.getItem('idlechurch_umzug_neu')), { code: 'K7MP42QX', importiert: 77, fertig: false });
  assert.ok('idlechurch_konto' in speicherEintraege(sp));
});

test('Umzug: Einspielen bei vollem Speicher stellt den alten Stand wieder her', async () => {
  const { einspielen } = await import('../js/system/umzug.js');
  class Voll extends Speicher { setItem(k, v) { if (k === 'idlechurch_dauerhaft' && v.includes('9')) throw new Error('voll'); super.setItem(k, v); } }
  const sp = new Voll({ idlechurch_dauerhaft: '{"prestige":1}' });
  assert.equal(einspielen({ idlechurch_dauerhaft: '{"prestige":9}' }, 'K7MP42QX', 1, sp), false);
  assert.equal(sp.getItem('idlechurch_dauerhaft'), '{"prestige":1}');
});

test('Umzug: alle Texte und Anleitungen da', () => {
  const t = TEXTE.umzug;
  for (const p of ['ios-safari', 'ios-anders', 'android', 'computer']) assert.ok(t.anleitung[p]?.length >= 2, p);
  for (const k of ['titel', 'grund', 'knopfJetzt', 'bereitTitel', 'installierenTitel', 'geschafftTitel', 'willkommenTitel', 'installierenCode', 'installiertText']) assert.ok(typeof t[k] === 'string' && t[k], k);
  assert.equal(t.schritte.length, 3);
});

test('Umzug: neues App-Symbol nur über manifest-neu.json, CSP erlaubt das Tausch-Manifest', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const { UMZUG } = await import('../js/inhalte/umzug.js');
  const wurzel = new URL('..', import.meta.url).pathname;
  const alt = JSON.parse(readFileSync(wurzel + 'manifest.json', 'utf8'));
  const neu = JSON.parse(readFileSync(wurzel + UMZUG.manifestNeu, 'utf8'));
  assert.ok(alt.icons.every((i) => i.src.startsWith('icons/icon-')), 'alte Adresse behält das alte Symbol');
  assert.ok(neu.icons.every((i) => i.src.startsWith('icons/neu-') && existsSync(wurzel + i.src)));
  assert.equal(neu.start_url, alt.start_url);
  for (const s of [UMZUG.symbolApple, UMZUG.symbolKlein, UMZUG.symbolAlt]) assert.ok(existsSync(wurzel + s), s);
  assert.match(readFileSync(wurzel + 'index.html', 'utf8'), /manifest-src 'self' data:/);
});

test('Umzug 1.9.2: Einspielen behält den Dank-Merker des Geräts', async () => {
  const { einspielen } = await import('../js/system/umzug.js');
  const sp = new Speicher({ idlechurch_umzug_neu: JSON.stringify({ code: 'AAAAAAAA', importiert: 1, dank: true }) });
  assert.ok(einspielen({ idlechurch_dauerhaft: '{"segen":1}' }, 'BBBBBBBB', 5, sp));
  const m = JSON.parse(sp.getItem('idlechurch_umzug_neu'));
  assert.equal(m.code, 'BBBBBBBB');
  assert.equal(m.dank, true);
});

test('Umzug 1.9.2: Schritte für jedes Gerät, Texte da', () => {
  const t = TEXTE.umzug;
  for (const g of ['ios-app', 'ios', 'android-app', 'android', 'computer']) assert.ok(t.so[g]?.length >= 2, g);
  for (const k of ['wichtig', 'wichtigComputer', 'fastTitel', 'fastText', 'fastWarten', 'knopfNeuEinpacken', 'leerTitel', 'leerText', 'leerKonto', 'installierenWichtig', 'dankTitel']) assert.ok(t[k], k);
  assert.ok(t.fenster.ios.includes('[safari]') && t.fenster.android);
  assert.match(t.dankHinweis(50), /50 Segen/);
  assert.match(t.geschafftDank(50), /50 Segen/);
});
