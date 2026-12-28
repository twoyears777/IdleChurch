// Test: Admin-Panel (ab 0.81.0) – reine Logik (admin/js/logik.js) und Sicherheits-Grundsätze der Seite
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { zuEingabe, vonEingabe, freigabeMeldung, nacheinanderFreigeben, meldungPruefen, geschenkText, versandHinweis, spielstandPruefen, standMitWerten, kartenListe, tageAuffuellen, seit, freigabenJeSchalter, planPruefen, planZeit } from '../admin/js/logik.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';

test('Zeiten: Berliner Zeit hin und zurück (Winter und Sommer)', () => {
  assert.equal(zuEingabe('2026-12-11T17:00:00+00:00'), '2026-12-11T18:00');
  assert.equal(vonEingabe('2026-12-11T18:00'), '2026-12-11T18:00:00+01:00');
  assert.equal(vonEingabe('2027-07-01T12:30'), '2027-07-01T12:30:00+02:00');
  assert.equal(zuEingabe(vonEingabe('2027-03-28T04:00')), '2027-03-28T04:00');
  assert.equal(vonEingabe(''), '');
  assert.equal(zuEingabe(null), '');
});

test('Meldung prüfen wie der Server', () => {
  const gut = { an: 'einzeln', konten: ['x'], titel: 'Hallo', text: 'Text', segen: 10, karten: [{ art: 'charakter', id: 'maria', anzahl: 2 }] };
  assert.equal(meldungPruefen(gut), '');
  assert.match(meldungPruefen({ ...gut, konten: [] }), /Empfänger/);
  assert.equal(meldungPruefen({ ...gut, an: 'alle', konten: [] }), '');
  assert.match(meldungPruefen({ ...gut, titel: 'x'.repeat(81) }), /Titel/);
  assert.match(meldungPruefen({ ...gut, segen: 100001 }), /Segen/);
  assert.match(meldungPruefen({ ...gut, karten: [{ art: 'charakter', id: 'maria', anzahl: 0 }] }), /Anzahl/);
  assert.match(meldungPruefen({ ...gut, bild: '../boese.png' }), /Bild/);
  assert.equal(geschenkText({ segen: 1000, karten: [{ anzahl: 2 }, { anzahl: 3 }], booster: 'danke' }), '1.000 Segen, 5 Karten, Booster „danke“');
});

test('Release-Meldung beim Freigeben: leer = keine, sonst schlichte Meldung an alle', () => {
  assert.equal(freigabeMeldung('', ''), null);
  assert.equal(freigabeMeldung('  ', '\n '), null);
  assert.equal(freigabeMeldung(undefined, null), null);
  const m = freigabeMeldung(' Neu im Spiel ', ' Gestalte deine Profil-Karte! ');
  assert.deepEqual(m, { an: 'alle', konten: [], titel: 'Neu im Spiel', text: 'Gestalte deine Profil-Karte!', knopf: '', bild: '', segen: 0, karten: [], booster: '', frage: false });
  assert.equal(meldungPruefen(m), '');
  assert.match(meldungPruefen(freigabeMeldung('', 'nur Text')), /Titel/); // halb ausgefüllt → Fenster bleibt offen
  assert.match(meldungPruefen(freigabeMeldung('nur Titel', '')), /Text/);
  assert.match(meldungPruefen(freigabeMeldung('x'.repeat(81), 'Text')), /Titel/);
  assert.match(meldungPruefen(freigabeMeldung('Titel', 'x'.repeat(601))), /Text/);
});

test('Mehrere Schalter freigeben: der Reihe nach, beim ersten Fehler Schluss', async () => {
  const liste = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
  const rufe = [];
  const gut = await nacheinanderFreigeben(liste, async (s) => { rufe.push(s.name); return { ok: true }; });
  assert.deepEqual(gut, { an: ['a', 'b', 'c'], fehler: null, offen: [] });
  assert.deepEqual(rufe, ['a', 'b', 'c']);
  rufe.length = 0;
  const halb = await nacheinanderFreigeben(liste, async (s) => { rufe.push(s.name); return s.name === 'b' ? { fehler: 'unbekannt_schalter' } : { ok: true }; });
  assert.deepEqual(halb, { an: ['a'], fehler: { name: 'b', grund: 'unbekannt_schalter' }, offen: ['c'] });
  assert.deepEqual(rufe, ['a', 'b']); // c wird nicht mehr versucht
  const netz = await nacheinanderFreigeben(liste, async () => { throw new Error('Failed to fetch'); });
  assert.deepEqual(netz, { an: [], fehler: { name: 'a', grund: 'netz' }, offen: ['b', 'c'] });
  const leer = await nacheinanderFreigeben(liste, async () => null); // Server antwortet ohne ok
  assert.equal(leer.fehler.grund, 'unbekannt');
  await assert.rejects(nacheinanderFreigeben(liste, async () => { throw new Error('sitzung'); }), /sitzung/); // abgelaufene Sitzung → Login
  assert.deepEqual(await nacheinanderFreigeben([], async () => ({ ok: true })), { an: [], fehler: null, offen: [] });
});

test('Spielstand prüfen und Schnell-Werte', () => {
  assert.ok(spielstandPruefen('{').fehler);
  assert.ok(spielstandPruefen('{"lauf":{}}').fehler);
  const { stand } = spielstandPruefen('{"lauf":{},"dauerhaft":{"segen":5,"prestige":2}}');
  const neu = standMitWerten(stand, { segen: 99, prestige: 3 });
  assert.equal(neu.dauerhaft.segen, 99);
  assert.equal(neu.dauerhaft.prestige, 3);
  assert.equal(stand.dauerhaft.segen, 5, 'Original bleibt');
  assert.ok(spielstandPruefen(JSON.stringify({ lauf: {}, dauerhaft: { x: 'a'.repeat(50001) } })).fehler);
});

test('Kartenliste enthält jede Karte, die ein Geschenk annehmen würde', () => {
  const liste = kartenListe(ALLE_CHARAKTERE, MINISTRIES);
  assert.equal(liste.length, ALLE_CHARAKTERE.length + MINISTRIES.length);
  assert.ok(liste.every((k) => k.id && k.name && (k.art === 'charakter' || k.art === 'ministry')));
});

test('Dashboard: Tage auffüllen, Zeit „seit“', () => {
  const t = tageAuffuellen([{ tag: '2026-12-10', sitzungen: 5, minuten: 30 }], 3, new Date('2026-12-10T12:00:00Z'));
  assert.deepEqual(t.map((x) => x.tag), ['2026-12-08', '2026-12-09', '2026-12-10']);
  assert.equal(t[2].sitzungen, 5);
  assert.equal(seit('2026-12-10T11:55:00Z', Date.parse('2026-12-10T12:00:00Z')), 'vor 5 Min.');
});

test('Admin-Seite: strenge CSP, noindex, keine fremden Skripte, kein innerHTML', () => {
  const html = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /noindex/);
  const ordner = new URL('../admin/js/ansicht/', import.meta.url);
  const code = [...readdirSync(ordner).map((f) => readFileSync(new URL(f, ordner), 'utf8')), readFileSync(new URL('../admin/js/haupt.js', import.meta.url), 'utf8')].join('\n');
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|eval\(/);
});

test('Service Worker lässt admin/ aus, dateien.json enthält das Panel nicht', () => {
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /new URL\('admin\/'/);
  assert.doesNotMatch(readFileSync(new URL('../dateien.json', import.meta.url), 'utf8'), /"admin\//);
});

test('SQL: Admin-Funktionen prüfen die Sitzung, Hilfsfunktionen sind nicht öffentlich', () => {
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-0.81.0-admin.sql', import.meta.url), 'utf8');
  assert.match(sql, /v_admin uuid := public\.idlechurch_admin_konto\(p_token\)/);
  assert.match(sql, /if v_admin is null then return json_build_object\('fehler', 'sitzung'\)/);
  for (const f of ['idlechurch_admin_konto(text)', 'idlechurch_admin_stand_setzen(uuid, jsonb)']) {
    assert.ok(sql.includes(`revoke all on function public.${f} from public, anon, authenticated;`), f);
    assert.ok(!sql.includes(`grant execute on function public.${f}`), f);
  }
  assert.match(sql, /revoke all on table public\.idlechurch_admins, public\.idlechurch_admin_sitzungen, public\.idlechurch_admin_log from anon, authenticated/);
});

test('0.87.0: Spezial-Freigaben je Schalter', () => {
  const m = freigabenJeSchalter([{ name: 'a', freigaben: ['multiplayer', 'x'] }, { name: 'b', freigaben: ['multiplayer'] }, { name: 'c' }]);
  assert.deepEqual(m.get('multiplayer'), ['a', 'b']);
  assert.deepEqual(m.get('x'), ['a']);
  assert.equal(freigabenJeSchalter(null).size, 0);
});

test('0.95.0: Schalter planen – Uhrzeit prüfen und anzeigen (Berliner Zeit)', () => {
  const jetzt = Date.parse('2026-12-11T12:00:00Z');
  assert.deepEqual(planPruefen('2026-12-14T18:00', jetzt), { um: '2026-12-14T18:00:00+01:00' });
  assert.ok(planPruefen('2026-12-11T12:00', jetzt).fehler, 'schon vorbei');
  assert.ok(planPruefen('', jetzt).fehler);
  assert.ok(planPruefen('2027-04-01T18:00', jetzt).fehler, 'mehr als 90 Tage');
  assert.equal(planZeit('2026-12-12T17:00:00Z'), 'Sa 12.12. 18:00');
  assert.equal(planZeit(null), '–');
});

test('0.95.0: SQL Schalter planen – Sitzung geprüft, Ausführen nicht öffentlich, jeder Plan nur einmal', () => {
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-0.95.0-schalter-planen.sql', import.meta.url), 'utf8');
  assert.match(sql, /v_admin uuid := public\.idlechurch_admin_konto\(p_token\)/);
  assert.match(sql, /if v_admin is null then return json_build_object\('fehler', 'sitzung'\)/);
  assert.ok(sql.includes('revoke all on function public.idlechurch_schalter_plaene_ausfuehren() from public, anon, authenticated;'));
  assert.ok(!sql.includes('grant execute on function public.idlechurch_schalter_plaene_ausfuehren'));
  assert.match(sql, /for update skip locked/);
  assert.match(sql, /perform public\.idlechurch_schalter_plaene_ausfuehren\(\);\n {2}return \(select/); // Spiel liest danach den neuen Stand
  assert.match(sql, /where name <> 'admin'\);/); // Notbremse bleibt fürs Spiel unsichtbar
});

test('1.0.0: Notizen im Admin-Panel – Filter + SQL prüft die Sitzung, Tabelle nur über Funktionen', async () => {
  const { kartenFiltern } = await import('../admin/js/logik.js');
  const karten = [{ art: 'charakter', id: 'a', name: 'Anna', seltenheit: 'selten', faehigkeit: 'Segensquelle' }, { art: 'ministry', id: 'b', name: 'Orgel', seltenheit: 'gewoehnlich' }];
  assert.equal(kartenFiltern(karten, {}).length, 2);
  assert.equal(kartenFiltern(karten, { suche: 'segens' })[0].id, 'a');
  assert.equal(kartenFiltern(karten, { seltenheit: 'gewoehnlich' })[0].id, 'b');
  assert.equal(kartenFiltern(karten, { art: 'ministry' }).length, 1);
  const sql = readFileSync(new URL('../werkzeuge/sql/idlechurch_1_0_0_admin_notizen.sql', import.meta.url), 'utf8');
  assert.equal(sql.match(/v_admin uuid := public\.idlechurch_admin_konto\(p_token\)/g).length, 2);
  assert.equal(sql.match(/if v_admin is null then return json_build_object\('fehler', 'sitzung'\)/g).length, 2);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on table public\.idlechurch_admin_notizen from anon, authenticated/);
  assert.doesNotMatch(sql, /grant (select|insert|update|delete|all) on table/i);
});

// ---------- Versionsverlauf (17.12.2026) ----------
import { versionenVerlauf, dauerText } from '../admin/js/logik.js';

test('Versionsverlauf: Doku-Pushes und Hotfix-Nummern zählen zur selben Version, live seit = erstes Deployment', () => {
  const dep = [ // neueste zuerst, wie GitHub
    { sha: 'e', created_at: '2026-12-17T06:43:37Z' }, // 1.7.0-2 (Doku)
    { sha: 'd', created_at: '2026-12-17T06:40:47Z' }, // 1.7.0-1
    { sha: 'c', created_at: '2026-12-17T06:25:09Z' }, // 1.6.2-1 Doku
    { sha: 'b', created_at: '2026-12-17T06:23:00Z' }, // 1.6.2-1
    { sha: 'a', created_at: '2026-12-17T06:06:00Z' }, // 1.6.1-1
    { sha: 'x', created_at: '2026-12-17T06:00:00Z' }, // unbekannt → übersprungen
  ];
  const v = { e: '1.7.0-2', d: '1.7.0-1', c: '1.6.2-1', b: '1.6.2-1', a: '1.6.1-1' };
  const r = versionenVerlauf(dep, v, Date.parse('2026-12-17T08:50:47Z'));
  assert.deepEqual(r.map((x) => x.version), ['1.7.0', '1.6.2', '1.6.1']);
  assert.equal(r[0].stand, '1.7.0-2'); assert.equal(r[0].live, true); assert.equal(r[0].bis, null);
  assert.equal(r[0].seit, '2026-12-17T06:40:47.000Z'); assert.equal(r[0].dauerMin, 130);
  assert.equal(r[1].seit, '2026-12-17T06:23:00.000Z'); assert.equal(r[1].bis, '2026-12-17T06:40:47.000Z'); assert.equal(r[1].dauerMin, 18);
  assert.equal(r[2].unsicher, true); assert.equal(r[0].unsicher, false);
});

test('Versionsverlauf: Anzahl, leere/kaputte Eingaben', () => {
  const dep = [{ sha: 'c', created_at: '2026-12-03T00:00:00Z' }, { sha: 'b', created_at: '2026-12-02T00:00:00Z' }, { sha: 'a', created_at: '2026-12-01T00:00:00Z' }];
  const r = versionenVerlauf(dep, { a: '1.0.0-1', b: '1.1.0-1', c: '1.2.0-1' }, Date.parse('2026-12-04T00:00:00Z'), 2);
  assert.deepEqual(r.map((x) => x.version), ['1.2.0', '1.1.0']);
  assert.equal(r[1].unsicher, false); // 1.0.0 davor ist bekannt
  assert.deepEqual(versionenVerlauf(null, null), []);
  assert.deepEqual(versionenVerlauf([{ sha: 'a', created_at: 'kaputt' }, { created_at: '2026-12-01T00:00:00Z' }], { a: '1.0.0' }), []);
  assert.deepEqual(versionenVerlauf([{ sha: 'a', created_at: '2026-12-01T00:00:00Z' }], { a: 'test' }), []);
  // Rückkehr zu einer alten Version (Rollback) = neuer Eintrag
  const rb = versionenVerlauf([{ sha: 'c', created_at: '2026-12-03T00:00:00Z' }, { sha: 'b', created_at: '2026-12-02T00:00:00Z' }, { sha: 'a', created_at: '2026-12-01T00:00:00Z' }],
    { a: '1.0.0-1', b: '1.1.0-1', c: '1.0.0-2' }, Date.parse('2026-12-04T00:00:00Z'));
  assert.deepEqual(rb.map((x) => x.version), ['1.0.0', '1.1.0', '1.0.0']);
});

test('dauerText', () => {
  assert.equal(dauerText(0), '0 Min.'); assert.equal(dauerText(18), '18 Min.'); assert.equal(dauerText(60), '1 Std.');
  assert.equal(dauerText(130), '2 Std. 10 Min.'); assert.equal(dauerText(60 * 50), '2 Tage 2 Std.'); assert.equal(dauerText(60 * 48), '2 Tage');
  assert.equal(dauerText(-5), '0 Min.'); assert.equal(dauerText('x'), '0 Min.');
});

// ---------- Spielsitzungen (1.9.0) ----------
import { sitzungenAufbereiten, SITZUNG_PAUSE_MIN } from '../admin/js/logik.js';
import * as logikSitzung from '../admin/js/logik.js';

test('Spielsitzungen: Dauer, Gerät, läuft, Summe, Sortierung, kaputte Einträge', () => {
  const jetzt = Date.parse('2026-12-17T12:00:00Z');
  const r = sitzungenAufbereiten([
    { start: '2026-12-16T10:00:00Z', ende: '2026-12-16T10:45:00Z', geraet: null },
    { start: '2026-12-17T11:30:00Z', ende: '2026-12-17T11:50:00Z', geraet: 2 },
    { start: 'kaputt', ende: '2026-12-17T11:50:00Z', geraet: 1 },
    null,
  ], jetzt);
  assert.equal(r.zeilen.length, 2);
  assert.equal(r.zeilen[0].geraet, '2'); assert.equal(r.zeilen[0].dauerMin, 20); assert.equal(r.zeilen[0].laeuft, true);
  assert.equal(r.zeilen[1].geraet, '–'); assert.equal(r.zeilen[1].laeuft, false);
  assert.equal(r.summeMin, 65);
  // genau an der Grenze ist die Sitzung vorbei
  const g = sitzungenAufbereiten([{ start: '2026-12-17T11:00:00Z', ende: new Date(jetzt - SITZUNG_PAUSE_MIN * 60000).toISOString(), geraet: 1 }], jetzt);
  assert.equal(g.zeilen[0].laeuft, false);
  assert.deepEqual(sitzungenAufbereiten(undefined), { zeilen: [], summeMin: 0 });
});

test('SQL 1.9.0 Spielsitzungen: 15 Min., 30 Stück, Tabelle gesperrt, Login-Fehler abgefangen', () => {
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.9.0-spielsitzungen.sql', import.meta.url), 'utf8');
  assert.match(sql, new RegExp(`interval '${SITZUNG_PAUSE_MIN} minutes'`));
  assert.match(sql, /offset 30\)/);
  assert.match(sql, /revoke all on public\.idlechurch_spielsitzungen from anon, authenticated/);
  assert.match(sql, /exception when others then null/);
  assert.match(sql, /idlechurch_admin_konto\(p_token\) is null then return json_build_object\('fehler', 'sitzung'\)/);
});

test('Spielsitzungen: bisText – gleicher Tag nur Uhrzeit (Berliner Zeit), sonst Datum', () => {
  const { bisText } = logikSitzung;
  assert.equal(bisText('2026-12-17T08:00:00Z', '2026-12-17T09:30:00Z'), '10:30');
  assert.equal(bisText('2026-12-16T22:30:00Z', '2026-12-16T23:30:00Z'), '17.12.26, 00:30'); // Mitternacht Berlin
  assert.equal(bisText('2026-12-17T08:00:00Z', 'kaputt'), '–');
});

test('Admin: 0 verschickt ist ein Fehler, weggelassene Packs werden genannt', () => {
  assert.equal(versandHinweis({ ok: true, verschickt: 0 }).art, 'fehler');
  assert.deepEqual(versandHinweis({ ok: true, verschickt: 1, ohne_pack: 0 }), { text: 'Verschickt an 1 Konto', art: 'ok' });
  assert.match(versandHinweis({ ok: true, verschickt: 18, ohne_pack: 11 }).text, /18 Konten, davon 11 ohne Pack/);
});

import { matchAuswerten, matchName, matchDauer } from '../admin/js/match.js';
test('1.28.0: DESERT-Auswertung – wer mit wem, Gäste, Bots, läuft/abgebrochen', () => {
  const jetzt = Date.parse('2026-12-28T12:00:00Z'), vor = (min) => new Date(jetzt - min * 60000).toISOString();
  const anna = (platz) => ({ konto_id: 'a', konto: 'Anna', name: 'Anna', figur: 'mose', platz }), ben = (platz) => ({ konto_id: 'b', konto: 'Ben', name: 'Benni', figur: 'paulus', platz });
  const carl = (platz, name = 'Carl') => ({ name, figur: 'isaak', platz }), bot = (platz) => ({ bot: true, name: '', figur: 'jakob', platz });
  const a = matchAuswerten([
    { id: 5, zeit: vor(1), plaetze: [anna(null), bot(), bot(), bot()] }, // läuft noch
    { id: 4, zeit: vor(30), sek: 70, plaetze: [anna(2), ben(1), carl(3), bot(4)] },
    { id: 3, zeit: vor(40), sek: 50, plaetze: [anna(1), ben(4), carl(3, 'carl '), bot(2)] },
    { id: 2, zeit: vor(60), plaetze: [anna(null), bot(), bot(), bot()] }, // mittendrin zugemacht
    { id: 1, zeit: vor(90), sek: 60, plaetze: [bot(1), bot(2)] }, // alle Konten gelöscht: zählt nicht
  ], jetzt);
  assert.deepEqual(a.summe, { runden: 4, freunde: 2, bots: 2, fertig: 2, abgebrochen: 1, laufen: 1, gaeste: 1, dauer: 60, spieler: 3 });
  assert.deepEqual(a.liste.map((r) => [r.id, r.stand, r.freunde, r.bots]), [[5, 'laeuft', false, 3], [4, 'fertig', true, 1], [3, 'fertig', true, 1], [2, 'abgebrochen', false, 3]]);
  assert.deepEqual(a.liste[1].menschen.map((p) => p.name), ['Ben („Benni“)', 'Anna', 'Carl (Gast)'], 'Sieger zuerst, Gast als Gast');
  assert.deepEqual(a.paare.map((p) => [p.namen.sort().join('+'), p.runden]), [['Anna+Ben', 2], ['Anna+Carl (Gast)', 2], ['Ben+Carl (Gast)', 2]]);
  const x = a.spieler.find((p) => p.name === 'Anna'); assert.deepEqual([x.runden, x.freunde, x.bots, x.siege], [4, 2, 2, 1]);
  assert.deepEqual(a.figuren.find((f) => f.id === 'mose'), { id: 'mose', gewaehlt: 4, gewonnen: 1 });
  assert.equal(matchName({ name: '' }), '? (Gast)'); assert.equal(matchDauer(74), '1:14 min'); assert.equal(matchDauer(null), '–');
  for (const muell of [null, undefined, {}, [null], [{ plaetze: null }]]) assert.equal(matchAuswerten(muell).summe.runden, 0);
});

test('1.28.0: SQL Match-Daten – Sitzung geprüft, Tabellen gesperrt, 90 Tage, mit dem Konto weg', () => {
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.28.0-match-daten.sql', import.meta.url), 'utf8');
  assert.match(sql, /idlechurch_admin_konto\(p_token\)/); assert.match(sql, /'fehler', 'sitzung'/); assert.match(sql, /on delete cascade/); assert.match(sql, /90 days/); assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on (table )?public\.idlechurch_match_runden[^;]*from[^;]*anon/);
});
