// Tests für 0.33.0: Vogel-Update (12 echte Vogelarten zum Antippen, entdeckte Arten dauerhaft). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { VOEGEL } from '../js/inhalte/voegel.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen, standUebernehmen, hauptDauerhaftAendern } from '../js/logik/speicher.js';
import {
  vogelWaehlen, truppGroesse, vogelPauseMs, voegelPruefen, voegelVereinigen, vogelEntdecken, entdeckteVoegel,
  istEntdeckt, VOGEL_ANZAHL, verfuegbareArten, vogelFliegtGerade, istEventVogel, vogelKapitel, buchReihenfolge,
  vogelSeltenheit, tageszeit, weltTageszeit, entdecktAm, voegelDatumPruefen, voegelDatumVereinigen, istKurzEvent,
} from '../js/logik/voegel.js';
import { VOGEL_FLUG } from '../design/voegel.js';
import { ASSETS } from '../design/assets.js';
import { existsSync } from 'node:fs';
import { eventFuer } from '../js/inhalte/events/index.js';
import { zeitMs } from '../js/logik/events.js';
import { saeen } from './hilfen.mjs';
import { schalterSetzen } from '../js/logik/schalter.js';
const vogelArt = (id) => VOEGEL.arten.find((a) => a.id === id) || null;
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const IDS = ['amsel', 'rotkehlchen', 'kohlmeise', 'blaumeise', 'spatz', 'buchfink', 'star', 'elster', 'eichelhaeher', 'buntspecht', 'rauchschwalbe', 'weissstorch',
  'halsbandsittich', 'eisvogel', 'allfarblori', 'ara', 'riesentukan', // ab 0.54.0
  'ringeltaube', 'gruenfink', 'stieglitz', 'kleiber', 'hausrotschwanz', 'zaunkoenig', 'mauersegler', 'turmfalke', 'kolkrabe',
  'wiedehopf', 'pirol', 'bienenfresser', 'uhu', // ab 0.63.0
  'waldkauz', 'waldohreule', 'schleiereule', 'nachtigall', 'nachtreiher', 'raufusskauz', // ab 0.78.0 nachts
  'waldschnepfe', 'ziegenmelker', 'steinkauz', 'rohrdommel', 'triel', 'sperlingskauz']; // ab 0.78.0 Dämmerung
const NACHT_IDS = IDS.slice(30, 36), DAEMMERUNG_IDS = IDS.slice(36, 42);
const EVENT_IDS = ['gimpel', 'bergfink', 'seidenschwanz', 'wintergoldhaehnchen', 'schneeammer', 'schneeeule']; // ab 0.63.0
const PARTY_IDS = ['flamingo', 'rosakakadu', 'papageitaucher', 'schneegans', 'kolibri', 'pfau']; // ab 0.72.0 (48h-Event-Maps)

// gleichmäßige Zufallsfolge (deterministisch)
function folge(n) { let i = 0; return () => ((i++ % n) + 0.5) / n; }

test('genau die 12 abgesprochenen Arten, jede mit Name und Funfact (höchstens ca. 90 Zeichen)', () => {
  assert.deepEqual(VOEGEL.arten.map((a) => a.id).sort(), [...IDS, ...EVENT_IDS, ...PARTY_IDS].sort());
  assert.equal(VOGEL_ANZAHL, 54);
  for (const id of [...IDS, ...EVENT_IDS, ...PARTY_IDS]) {
    const t = TEXTE.voegel.arten[id];
    assert.ok(t?.name && t?.fakt, `Text fehlt: ${id}`);
    const sb = TEXTE.voegel.steckbrief[id]; // ab 0.63.0: Steckbrief im Vogelkunde-Buch
    assert.ok(Array.isArray(sb) && sb.length === 3 && sb.every((x) => typeof x === 'string' && x), `Steckbrief fehlt: ${id}`);
    assert.ok(t.fakt.length <= 95, `${id}: Funfact zu lang (${t.fakt.length})`);
  }
  for (const a of VOEGEL.arten) assert.ok(a.gewicht > 0, `${a.id}: Gewicht`);
});

test('Häufigkeit: häufige Arten oft, Weißstorch selten, nie dieselbe Art zweimal hintereinander', () => {
  const n = 20000;
  const z = folge(n);
  const zaehler = {};
  let letzte = null;
  for (let i = 0; i < n; i++) {
    const a = vogelWaehlen(zufall, letzte);
    assert.notEqual(a.id, letzte);
    letzte = a.id;
    zaehler[a.id] = (zaehler[a.id] || 0) + 1;
  }
  assert.ok(zaehler.spatz > zaehler.blaumeise && zaehler.blaumeise > zaehler.rauchschwalbe && zaehler.rauchschwalbe > zaehler.weissstorch);
  assert.ok(zaehler.weissstorch / n < 0.015, 'Storch zu häufig');
  // ohne Ausschluss: Auswahl folgt genau den Gewichten (gleichmäßige Folge über alle Gewichte)
  const summe = VOEGEL.arten.reduce((s, a) => s + a.gewicht, 0);
  const genau = {};
  for (let i = 0; i < n; i++) { const a = vogelWaehlen(z); genau[a.id] = (genau[a.id] || 0) + 1; }
  for (const a of VOEGEL.arten) assert.ok(Math.abs(genau[a.id] / n - a.gewicht / summe) < 0.002, a.id);
  assert.equal(vogelWaehlen(() => 0.999999).id, VOEGEL.arten.at(-1).id);
});

test('Trupp nur bei Staren, Pausen im Bereich aus den Inhalten', () => {
  assert.equal(truppGroesse(vogelArt('amsel'), () => 0.99), 1);
  const star = vogelArt('star');
  assert.equal(truppGroesse(star, () => 0), star.trupp[0]);
  assert.equal(truppGroesse(star, () => 0.9999), star.trupp[1]);
  assert.equal(vogelPauseMs(false, () => 0), VOEGEL.abstandSek[0] * 1000);
  assert.equal(vogelPauseMs(false, () => 1), VOEGEL.abstandSek[1] * 1000);
  assert.equal(vogelPauseMs(true, () => 0), VOEGEL.ersterSek[0] * 1000);
});

test('Entdecken: erstes Antippen zählt, zweites nicht, unbekannte Arten nie', () => {
  const d = neuDauerhaft(MINISTRIES);
  assert.deepEqual(d.voegel, []);
  assert.equal(vogelEntdecken(d, 'amsel'), true);
  assert.equal(vogelEntdecken(d, 'amsel'), false);
  assert.equal(vogelEntdecken(d, 'pinguin'), false);
  assert.equal(vogelEntdecken(d, 'weissstorch'), true);
  assert.deepEqual(d.voegel, ['amsel', 'weissstorch']);
  assert.equal(entdeckteVoegel(d), 2);
  assert.ok(istEntdeckt(d, 'amsel') && !istEntdeckt(d, 'spatz'));
});

test('Speicher: alte Spielstände ohne Vögel lesbar, kaputte Listen bereinigt', () => {
  const lauf = neuerLauf(MINISTRIES);
  const alt = neuDauerhaft(MINISTRIES);
  delete alt.voegel;
  ergaenzen(lauf, alt, MINISTRIES);
  assert.deepEqual(alt.voegel, []);
  const kaputt = neuDauerhaft(MINISTRIES);
  kaputt.voegel = ['amsel', 'amsel', 7, null, 'dodo', 'star'];
  ergaenzen(neuerLauf(MINISTRIES), kaputt, MINISTRIES);
  assert.deepEqual(kaputt.voegel, ['amsel', 'star']);
  assert.deepEqual(voegelPruefen('amsel'), []);
});

test('Konto: beim Übernehmen eines Stands gehen entdeckte Vögel beider Seiten nicht verloren', () => {
  assert.deepEqual(voegelVereinigen(['amsel', 'star'], ['star', 'elster', 'x']), ['amsel', 'star', 'elster']);
  const speicher = new Map();
  const sp = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
  const wolke = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['spatz'] }, zuletzt: 2 };
  const lokal = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['weissstorch'] }, zuletzt: 1 };
  assert.ok(standUebernehmen(wolke, lokal, sp));
  const roh = JSON.parse(speicher.get('idlechurch_dauerhaft'));
  const d = roh.wert ?? roh;
  assert.deepEqual(d.voegel, ['spatz', 'weissstorch']);
  assert.deepEqual(wolke.dauerhaft.voegel, ['spatz'], 'Stand aus dem Konto bleibt unverändert');
});

// ---------- ab 0.63.0: mehr Vögel, Event-Vögel, Vogelkunde-Buch ----------
test('0.63.0: jede Art hat Flugbild und Bild, Event-Vögel gehören zu einem echten Event', () => {
  for (const a of VOEGEL.arten) {
    assert.ok(VOGEL_FLUG.arten[a.id], `Flugbild fehlt: ${a.id}`);
    assert.ok(existsSync(new URL('../' + ASSETS.vogel(a.id), import.meta.url)), `Bild fehlt: ${a.id}`);
    for (const ev of a.events || []) assert.ok(eventFuer(ev), `${a.id}: Event ${ev} unbekannt`);
  }
  assert.deepEqual(VOEGEL.arten.filter(istEventVogel).map((a) => a.id).sort(), [...EVENT_IDS, ...PARTY_IDS].sort());
  for (const p of Object.values(ASSETS.vogelbuch)) assert.ok(existsSync(new URL('../' + p, import.meta.url)), p);
});

test('0.63.0: Event-Vögel fliegen nur, solange ihr Event läuft (nicht in der Testphase)', () => {
  const ev = eventFuer('weihnachten-2026');
  const mitten = zeitMs(ev.start) + 3600e3, danach = zeitMs(ev.ende) + 1, davor = zeitMs(ev.start) - 1;
  const ids = (t) => verfuegbareArten(t).map((a) => a.id);
  for (const id of EVENT_IDS) {
    assert.ok(ids(mitten).includes(id), `${id} im Event`);
    assert.ok(!ids(danach).includes(id) && !ids(davor).includes(id), `${id} außerhalb`);
  }
  for (const id of IDS.slice(0, 30)) assert.ok(ids(danach).includes(id) && ids(mitten).includes(id), `${id} immer`); // ab 0.78.0 ohne Nacht-/Dämmerungsvögel (brauchen Server-Zeit)
  assert.equal(vogelFliegtGerade(null), false);
  // Auswahl mit verfügbaren Arten: außerhalb des Events nie ein Event-Vogel
  let letzte = null;
  for (let i = 0; i < 3000; i++) { const a = vogelWaehlen(zufall, letzte, verfuegbareArten(danach)); assert.ok(!istEventVogel(a)); letzte = a.id; }
  // im Event kommt die seltenste Event-Art in ca. 400 Vögeln mehrmals (Annahme 15–20 Min. am Tag, 17 Tage)
  const summe = verfuegbareArten(mitten).reduce((s, a) => s + a.gewicht, 0);
  assert.ok(400 * vogelArt('schneeeule').gewicht / summe >= 2.5);
});

test('0.63.0: Buch-Reihenfolge nach Kapiteln, Seltenheit im Steckbrief', () => {
  const r = buchReihenfolge();
  assert.equal(r.length, 54);
  assert.equal(vogelKapitel(vogelArt('waldkauz')), 'nacht');
  assert.equal(vogelKapitel(vogelArt('triel')), 'daemmerung');
  const nr = r.map((a) => VOEGEL.kapitel.indexOf(vogelKapitel(a)));
  for (let i = 1; i < nr.length; i++) assert.ok(nr[i] >= nr[i - 1], 'Kapitel sortiert');
  assert.equal(vogelKapitel(vogelArt('gimpel')), 'winter');
  assert.equal(vogelKapitel(vogelArt('pfau')), 'party');
  assert.equal(vogelKapitel(vogelArt('ara')), 'bunt');
  assert.equal(vogelKapitel(vogelArt('amsel')), 'heimisch');
  assert.equal(vogelSeltenheit(vogelArt('spatz')), 'haeufig');
  assert.equal(vogelSeltenheit(vogelArt('weissstorch')), 'sehrSelten');
  assert.equal(vogelSeltenheit(vogelArt('schneeeule')), 'event');
  for (const a of VOEGEL.arten) assert.ok(TEXTE.vogelbuch.seltenheit[vogelSeltenheit(a)], a.id);
  for (const k of VOEGEL.kapitel) assert.ok(TEXTE.vogelbuch.kapitel[k], k);
});

test('0.63.0: Tag der Entdeckung wird gemerkt, alte Stände ohne Datum lesbar, Konto behält den früheren Tag', () => {
  const d = neuDauerhaft(MINISTRIES);
  assert.deepEqual(d.voegelDatum, {});
  vogelEntdecken(d, 'gimpel', 1000);
  vogelEntdecken(d, 'gimpel', 5000);
  assert.equal(entdecktAm(d, 'gimpel'), 1000);
  assert.equal(entdecktAm(d, 'amsel'), null);
  const alt = neuDauerhaft(MINISTRIES);
  delete alt.voegelDatum;
  alt.voegel = ['amsel'];
  ergaenzen(neuerLauf(MINISTRIES), alt, MINISTRIES);
  assert.deepEqual(alt.voegelDatum, {});
  assert.deepEqual(voegelDatumPruefen({ amsel: 5, dodo: 3, star: -1, elster: 'x' }), { amsel: 5 });
  assert.deepEqual(voegelDatumPruefen([1, 2]), {});
  assert.deepEqual(voegelDatumVereinigen({ amsel: 9, star: 4 }, { amsel: 3, uhu: 7 }), { amsel: 3, star: 4, uhu: 7 });
  const speicher = new Map();
  const sp = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
  const wolke = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['uhu'], voegelDatum: { uhu: 50 } }, zuletzt: 2 };
  const lokal = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['uhu', 'gimpel'], voegelDatum: { uhu: 20, gimpel: 30 } }, zuletzt: 1 };
  assert.ok(standUebernehmen(wolke, lokal, sp));
  const roh = JSON.parse(speicher.get('idlechurch_dauerhaft'));
  assert.deepEqual((roh.wert ?? roh).voegelDatum, { uhu: 20, gimpel: 30 });
});

// ---------- ab 0.72.0: Party-Gäste nur auf der Map der 48h-Events ----------
test('0.72.0: Party-Vögel fliegen nur auf der Map eines Kurz-Events, dort nur sie', () => {
  const rave = eventFuer('rave-2026'), eis = eventFuer('eisdisco-2026'), weih = eventFuer('weihnachten-2026');
  assert.ok(istKurzEvent(rave) && istKurzEvent(eis), '48h-Events sind Kurz-Events');
  assert.ok(!istKurzEvent(weih) && !istKurzEvent(null), 'Weihnachten (24 Tage) nicht');
  const mitten = zeitMs(eis.start) + 3600e3;
  // normales Spiel: nie ein Party-Vogel, auch nicht während des Kurz-Events
  for (const t of [mitten, zeitMs(eis.ende) + 1]) assert.ok(!verfuegbareArten(t).some((a) => a.kurzEvent));
  // auf der Kurz-Event-Map: genau die Party-Vögel; auf einer langen Event-Map keine Vögel
  assert.deepEqual(verfuegbareArten(mitten, undefined, eis).map((a) => a.id).sort(), [...PARTY_IDS].sort());
  assert.deepEqual(verfuegbareArten(mitten, undefined, weih), []);
  // seltenster Party-Vogel kommt in einer Stunde (ca. 70 Vögel) im Schnitt mindestens einmal
  const party = verfuegbareArten(mitten, undefined, eis);
  const summe = party.reduce((s, a) => s + a.gewicht, 0);
  assert.ok(70 * vogelArt('pfau').gewicht / summe >= 1);
  assert.equal(vogelSeltenheit(vogelArt('pfau')), 'event');
  assert.ok(TEXTE.vogelbuch.kapitelHinweis.party && TEXTE.vogelbuch.unbekanntParty);
});

test('0.72.0: Entdecken aus dem Event-Lauf schreibt in den Spielstand des normalen Spiels', () => {
  const speicher = new Map();
  const sp = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
  assert.equal(hauptDauerhaftAendern((d) => vogelEntdecken(d, 'pfau', 5), sp), false, 'ohne Spielstand nichts');
  sp.setItem('idlechurch_dauerhaft', JSON.stringify({ ...neuDauerhaft(MINISTRIES), voegel: ['spatz'] }));
  assert.equal(hauptDauerhaftAendern((d) => vogelEntdecken(d, 'pfau', 5), sp), true);
  assert.equal(hauptDauerhaftAendern((d) => vogelEntdecken(d, 'pfau', 9), sp), false, 'zweites Mal nicht neu');
  const d = JSON.parse(speicher.get('idlechurch_dauerhaft'));
  assert.deepEqual(d.voegel, ['spatz', 'pfau']);
  assert.equal(d.voegelDatum.pfau, 5);
});

test('0.78.0: Nacht-/Dämmerungsvögel fliegen nur in ihrer Tageszeit (deutsche Zeit laut Server)', () => {
  assert.deepEqual(VOEGEL.arten.filter((a) => a.zeit === 'nacht').map((a) => a.id).sort(), [...NACHT_IDS].sort());
  assert.deepEqual(VOEGEL.arten.filter((a) => a.zeit === 'daemmerung').map((a) => a.id).sort(), [...DAEMMERUNG_IDS].sort());
  // 10.12.2026 in Deutschland (Winterzeit, UTC+1): Stunde h deutsch = h-1 UTC
  const um = (h) => Date.UTC(2026, 11, 10, h - 1, 30);
  const erwartet = { 0: 'nacht', 5: 'nacht', 6: 'daemmerung', 7: 'daemmerung', 8: 'tag', 12: 'tag', 19: 'tag', 20: 'daemmerung', 21: 'daemmerung', 22: 'nacht', 23: 'nacht' };
  for (const [h, zeit] of Object.entries(erwartet)) assert.equal(tageszeit(um(Number(h))), zeit, `${h} Uhr`);
  // Sommerzeit (UTC+2): 22 Uhr deutsch = 20 Uhr UTC
  assert.equal(tageszeit(Date.UTC(2026, 6, 1, 20, 0)), 'nacht');
  assert.equal(tageszeit(Date.UTC(2026, 6, 1, 19, 59)), 'daemmerung');
  assert.equal(tageszeit(null), null);
  const ids = (server) => verfuegbareArten(Date.UTC(2026, 0, 20), undefined, null, server).map((a) => a.id);
  const nacht = ids(Date.UTC(2026, 0, 20, 23, 0)), daemmerung = ids(Date.UTC(2026, 0, 20, 6, 0)), tag = ids(Date.UTC(2026, 0, 20, 12, 0)), ohne = ids(null);
  for (const id of NACHT_IDS) { assert.ok(nacht.includes(id)); assert.ok(!daemmerung.includes(id) && !tag.includes(id) && !ohne.includes(id), id); }
  for (const id of DAEMMERUNG_IDS) { assert.ok(daemmerung.includes(id)); assert.ok(!nacht.includes(id) && !tag.includes(id) && !ohne.includes(id), id); }
  assert.ok(nacht.includes('amsel') && tag.includes('amsel') && ohne.includes('amsel'), 'normale Vögel immer');
  // eher selten: je Tageszeit höchstens ca. 4 % aller Vögel
  const summe = (l) => l.reduce((x, id) => x + vogelArt(id).gewicht, 0);
  assert.ok(summe(NACHT_IDS) / summe(nacht) < 0.04 && summe(DAEMMERUNG_IDS) / summe(daemmerung) < 0.04);
  // kein Hinweis auf die Uhrzeit im Buch
  assert.ok(!TEXTE.vogelbuch.kapitelHinweis.nacht && !TEXTE.vogelbuch.kapitelHinweis.daemmerung);
});

test('ab 0.78.2: Nacht-/Dämmerungs-Kapitel heißen „???“, bis ein Vogel daraus entdeckt ist', async () => {
  assert.deepEqual(VOEGEL.geheimeKapitel, ['nacht', 'daemmerung']);
  for (const k of VOEGEL.geheimeKapitel) assert.ok(VOEGEL.kapitel.includes(k), k);
  const { readFileSync } = await import('node:fs');
  const code = readFileSync(new URL('../js/ansicht/karten/vogelbuch.js', import.meta.url), 'utf8');
  // Kapitelnamen nur über kapitelName() (dort die einzige Stelle mit T.kapitel[…])
  assert.equal((code.match(/T\.kapitel\[/g) || []).length, 1);
});

test('0.80.0: Tag-Nacht-Rhythmus der Welt – Tageszeit nur bei Dämmerung/Nacht und mit Schalter tagnacht', () => {
  schalterSetzen({ tagnacht: true });
  const um = (h) => Date.UTC(2026, 11, 10, h - 1, 30); // Winter: deutsche Zeit = UTC + 1
  assert.equal(weltTageszeit(um(12)), null);
  assert.equal(weltTageszeit(um(7)), 'daemmerung');
  assert.equal(weltTageszeit(um(23)), 'nacht');
  assert.equal(weltTageszeit(null), null);
  schalterSetzen({ tagnacht: false });
  assert.equal(weltTageszeit(um(23)), null);
  schalterSetzen({});
  assert.equal(weltTageszeit(um(23)), null); // Voreinstellung aus (erst Tester)
});
