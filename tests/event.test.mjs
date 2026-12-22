// Tests zu event (zusammengelegt aus tests/neu024-event, neu033-eventlandschaft, neu0352-hotfix). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { EVENTS, eventFuer } from '../js/inhalte/events/index.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { alleFaktor, bauen, nachholen, offlineAnteil, stufenKaufen, zeitVergeht } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { belohnungZeit, eventLaeuft, eventStandLoeschbar, eventTruhe, imTopf, laufendeEvents, ranglisteOffen, staffelFuer, zeitMs } from '../js/logik/events.js';
import { eventTruhenKarten, shopTruhen } from '../js/logik/truhen.js';
import { belohnungAbgeholt as abgeholtR, belohnungAntwort, belohnungNurMarkieren, belohnungVersuchMerken, eventGeschenkeUebernehmen, eventLaden, eventMinistries, eventQuestTruheOeffnen, eventQuestsSichern, eventSpeichern, eventStandPruefen, kalenderBereit, kalenderTag, nachholenPreis, neuerEventStand, schlittenDa, schlittenEinsammeln, sterneGutschreiben, tuerOeffnen, tuerZustand } from '../js/logik/eventlauf.js';
import { questPruefen, questZaehlen } from '../js/logik/quests.js';
import { EVENT_WELT, eventDekoPfade } from '../design/eventwelt.js';
import { DEKO_GANZ } from '../design/deko.js';
import { saeen, elementeCss } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu024-event.test.mjs =====
{
  // Tests 0.24.0: Weihnachts-Event „Stern über Bethlehem“ (Event-Vorlage, Event-Lauf, Josef/Hirte/Gabriel, Weihnachts-Truhe)

  const E = eventFuer('weihnachten-2026');
  const IM_EVENT = zeitMs('2026-12-10T12:00:00+01:00');
  const NACH_EVENT = zeitMs('2026-12-26T12:00:00+01:00');
  const FEST = ['bibel', 'orgel', 'jugendkreis', 'senioren', 'lobpreis', 'kinderkirche', 'krabbelgruppe'];
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const EM = eventMinistries(E, TEXTE.events?.[E.id]?.ministries || {});
  const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

  test('Event-Vorlage: Datei eingetragen, 7 Ministries, 24 Türchen, Zeitraum bis 25.12. 18:00', () => {
    assert.ok(EVENTS.includes(E));
    assert.equal(E.ministries.length, 7);
    assert.equal(E.kalender.tuerchen.length, 24);
    assert.equal(new Date(E.ende).toISOString(), '2026-12-25T17:00:00.000Z');
    assert.equal(new Date(E.ranglisteEnde).toISOString(), '2026-12-24T17:00:00.000Z');
    for (const e of E.ministries) assert.ok(MINISTRIES.some((m) => m.id === e.bildVon), e.id);
    for (const id of E.charaktere) assert.equal(charakterFuer(id)?.event, E.id, id);
    for (const t of E.kalender.tuerchen) if (t.karte) assert.ok(E.charaktere.includes(t.karte));
  });

  test('Event läuft nur im Zeitraum; danach weder Event noch Truhe', () => {
    assert.equal(eventLaeuft(E, IM_EVENT), true);
    assert.equal(laufendeEvents(IM_EVENT)[0], E);
    assert.deepEqual(laufendeEvents(NACH_EVENT), []);
    assert.equal(eventLaeuft(E, zeitMs('2026-12-25T17:59:59+01:00')), true);
    assert.equal(eventLaeuft(E, zeitMs('2026-12-25T18:00:00+01:00')), false);
    assert.equal(eventTruhe(IM_EVENT)?.id, 'weihnachten');
    assert.equal(eventTruhe(NACH_EVENT), null);
    assert.ok(shopTruhen(IM_EVENT).some((t) => t.id === 'weihnachten'));
    assert.ok(!shopTruhen(NACH_EVENT).some((t) => t.id === 'weihnachten'));
    assert.equal(ranglisteOffen(E, zeitMs('2026-12-24T17:59:00+01:00')), true);
    assert.equal(ranglisteOffen(E, zeitMs('2026-12-24T18:00:00+01:00')), false);
    assert.equal(belohnungZeit(E, zeitMs('2026-12-24T18:00:00+01:00')), true);
    // ab 0.35.2 (Lukas): Belohnung bis einschließlich 31.12. abholbar (vorher nur bis Event-Ende 25.12. 18:00)
    assert.equal(belohnungZeit(E, zeitMs('2026-12-25T18:00:00+01:00')), true);
    assert.equal(belohnungZeit(E, zeitMs('2026-12-31T23:59:00+01:00')), true);
    assert.equal(belohnungZeit(E, zeitMs('2027-01-01T00:00:00+01:00')), false);
  });

  test('Event-Charaktere nur während des Events im Truhen-Topf', () => {
    for (const id of ['josef', 'hirte', 'gabriel']) {
      assert.equal(imTopf(charakterFuer(id), IM_EVENT), true);
      assert.equal(imTopf(charakterFuer(id), NACH_EVENT), false);
    }
    assert.equal(imTopf(charakterFuer('maria'), NACH_EVENT), true);
  });

  test('Rangliste-Staffeln', () => {
    assert.equal(staffelFuer(E, 1).segen, 1500);
    assert.equal(staffelFuer(E, 2).segen, 1000);
    assert.equal(staffelFuer(E, 3).ultra, 1);
    assert.equal(staffelFuer(E, 10).segen, 600);
    assert.equal(staffelFuer(E, 11).segen, 300);
    assert.equal(staffelFuer(E, 500).segen, 100);
    assert.equal(staffelFuer(E, null), null);
  });

  test('Josef verstärkt Maria (+0,1, +0,05 je Level), nur mit Maria', () => {
    const z = neu();
    z.dauerhaft.mitarbeiter.josef = { level: 1, anzahl: 0 };
    assert.equal(alleFaktor(z), 1, 'ohne Maria keine Wirkung');
    z.dauerhaft.mitarbeiter.maria = { level: 1, anzahl: 0 };
    assert.equal(alleFaktor(z), 1.4);
    z.dauerhaft.mitarbeiter.josef.level = 10;
    assert.equal(alleFaktor(z), 1.85);
  });

  test('Offline nur 50 %, Hirte ×1,1 (+0,1 je Level, höchstens 100 %)', () => {
    const z = neu();
    assert.equal(REGELN.offlineAnteil, 0.5);
    z.lauf.plaetze = z.lauf.plaetze.filter((id) => id !== 'bibel'); // ab 0.35.0: ohne Gabe der Bibelstunde (Offline ×1,5)
    assert.equal(offlineAnteil(z), 0.5);
    z.dauerhaft.mitarbeiter.hirte = { level: 1, anzahl: 0 };
    assert.equal(offlineAnteil(z), 0.55);
    z.dauerhaft.mitarbeiter.hirte.level = 10;
    assert.equal(offlineAnteil(z), 1);
    const a = neu(); a.lauf.ministries.bibel.automatisch = true;
    const b = neu(); b.lauf.ministries.bibel.automatisch = true;
    zeitVergeht(a, aktiveMinistries(a), 3600);
    const r = nachholen(b, aktiveMinistries(b), 1, 1 + 3600e3);
    // ab 0.35.0: Anteil mit Gabe der Bibelstunde; ab 1.5.2: die ersten offlineAnteilAbSek Sekunden zählen voll
    const anteil = (REGELN.offlineAnteilAbSek + (3600 - REGELN.offlineAnteilAbSek) * offlineAnteil(b)) / 3600;
    assert.ok(Math.abs(r.verdient - a.lauf.spenden * anteil) < 1e-6);
  });

  test('Gabriel bringt Segen nach Zeit wie David (stärker)', () => {
    const g = charakterFuer('gabriel');
    assert.equal(g.seltenheit, 'sehrSelten');
    assert.equal(g.zeitSegen.length, REGELN.mitarbeiterMaxLevel);
    assert.ok(g.zeitSegen[0].segen > charakterFuer('david').zeitSegen[0].segen);
  });

  test('Weihnachts-Truhe: 50 Segen, viele Event-Charaktere', () => {
    const t = E.truhe;
    assert.equal(t.preisSegen, 50);
    const z = neu();
    let n = 0, x = 12345;
    const zufall = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let i = 0; i < 40; i++) n += eventTruhenKarten(z, t, zufall).filter((k) => E.charaktere.includes(k.id)).length;
    assert.ok(n > 40 * 15 * 0.25 && n < 40 * 15 * 0.55, String(n));
  });

  test('Event-Lauf: eigener Stand, Sterne gesammelt, Bauen/Stufen wie im Spiel', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    assert.deepEqual(s.lauf.plaetze, E.ministries.map((m) => m.id));
    assert.equal(s.lauf.ministries.krippenspiel.stufe, 1);
    const A = aktiveMinistries(s, EM);
    assert.equal(A.length, 7);
    sterneGutschreiben(s, 1e8);
    assert.equal(s.event.gesammelt, 1e8);
    assert.equal(A[1].freischaltKosten, E.bauenKosten[1], 'Baupreis aus der Event-Datei (ab 0.24.1)');
    assert.equal(bauen(s, A[1]), true);
    const r = stufenKaufen(s, A[0], 10);
    assert.equal(r.gekauft, 10);
    assert.equal(s.event.gesammelt, 1e8, 'Ausgaben zählen nicht');
    assert.equal(Object.keys(s.dauerhaft.mitarbeiter).length, 0);
    const sp = speicher();
    eventSpeichern(E, s, sp, IM_EVENT);
    const geladen = eventLaden(E, EM, sp, IM_EVENT);
    assert.equal(geladen.event.gesammelt, 1e8);
    assert.equal(geladen.lauf.ministries.krippenspiel.stufe, 11);
    assert.equal(eventStandPruefen({ kaputt: 1 }, E, EM).event.gesammelt, 0);
  });

  test('Schlitten: steht beim ersten Mal da, dann nach abstandSek, bringt Sterne', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    assert.equal(schlittenDa(s, E, IM_EVENT), true);
    const sterne = schlittenEinsammeln(s, E, EM, IM_EVENT);
    assert.ok(sterne >= E.schlitten.sterneMin);
    assert.equal(s.event.gesammelt, sterne);
    assert.equal(schlittenDa(s, E, IM_EVENT + 1000), false);
    assert.equal(schlittenDa(s, E, IM_EVENT + E.schlitten.abstandSek * 1000), true);
  });

  test('Event-Quests: 3 verschiedene, Geschenk-Truhe bringt Sterne', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    eventQuestsSichern(s, E, EM);
    assert.equal(s.lauf.quests.length, 3);
    assert.equal(new Set(s.lauf.quests.map((q) => q.art)).size, 3);
    questZaehlen(s, 'stufen', 1000);
    const i = s.lauf.quests.findIndex((q) => q.art === 'stufen');
    const r = eventQuestTruheOeffnen(s, E, EM, i);
    assert.ok(r.sterne >= E.questTruhe.sterneMin);
    assert.equal(eventQuestTruheOeffnen(s, E, EM, (i + 1) % 3), null);
    sterneGutschreiben(s, 1e12); questPruefen(s);
    assert.ok(s.lauf.quests.some((q) => q.art !== 'spenden' || q.stand >= q.ziel));
  });

  test('Event-Quests (ab 0.25.0): Arten wie im Hauptspiel, alte Quests bauen/auto werden ersetzt', () => {
    assert.deepEqual(E.quests.map((q) => q.art).sort(), ['geschenke', 'schlitten', 'spenden', 'stufen']);
    const s = neuerEventStand(E, EM, IM_EVENT);
    s.lauf.quests = [{ art: 'bauen', ziel: 1, stand: 0, basisSegen: 0, basisSpenden: 0 }, { art: 'auto', ziel: 1, stand: 0 },
      { art: 'stufen', ziel: 100, stand: 40, basisSegen: 0, basisSpenden: 0 }];
    eventQuestsSichern(s, E, EM);
    assert.equal(s.lauf.quests.length, 3);
    assert.ok(s.lauf.quests.every((q) => ['geschenke', 'schlitten', 'spenden', 'stufen'].includes(q.art)));
    assert.equal(s.lauf.quests.find((q) => q.art === 'stufen').stand, 40);
  });

  test('Event-Quests: Türchen zählt „Öffne Geschenke“, Hauptspiel-Stand bleibt unberührt', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    s.lauf.quests = [{ art: 'geschenke', ziel: 1, stand: 0, basisSegen: 0, basisSpenden: 0 }];
    eventQuestsSichern(s, E, EM);
    const haupt = { lauf: { quests: [{ art: 'truhen', ziel: 3, stand: 0 }] } };
    assert.ok(tuerOeffnen(s, E, EM, 10, IM_EVENT));
    questZaehlen(s, 'geschenke');
    assert.equal(s.lauf.quests.find((q) => q.art === 'geschenke').stand, 1);
    assert.equal(haupt.lauf.quests[0].stand, 0);
  });

  test('0.36.0 B13: am 25.12. ist das letzte Türchen gratis UND das Symbol zeigt den Punkt', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    const am25 = zeitMs('2026-12-25T10:00:00+01:00');
    const letztes = E.kalender.tuerchen.length;
    assert.equal(tuerZustand(s, E, letztes, am25), 'heute');
    assert.equal(kalenderBereit(s, E, am25), true, 'vorher fehlte hier der Punkt');
    assert.ok(tuerOeffnen(s, E, EM, letztes, am25));
    assert.equal(kalenderBereit(s, E, am25), false);
  });

  test('Adventskalender: heute gratis, verpasste gegen Sterne, Zukunft zu; Segen/Karte warten aufs Spiel', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    assert.equal(kalenderTag(E, IM_EVENT), 10);
    assert.equal(kalenderTag(E, zeitMs('2026-11-30T12:00:00+01:00')), 0);
    assert.equal(tuerZustand(s, E, 10, IM_EVENT), 'heute');
    assert.equal(tuerZustand(s, E, 4, IM_EVENT), 'verpasst');
    assert.equal(tuerZustand(s, E, 11, IM_EVENT), 'zu');
    assert.equal(kalenderBereit(s, E, IM_EVENT), true);
    assert.ok(tuerOeffnen(s, E, EM, 10, IM_EVENT));
    assert.equal(tuerZustand(s, E, 10, IM_EVENT), 'offen');
    assert.equal(s.event.fuersSpiel.segen, 5);
    assert.equal(tuerOeffnen(s, E, EM, 11, IM_EVENT), null);
    assert.equal(tuerOeffnen(s, E, EM, 4, IM_EVENT), null, 'zu wenig Sterne');
    s.lauf.spenden = nachholenPreis(s, E, EM);
    assert.ok(tuerOeffnen(s, E, EM, 4, IM_EVENT));
    assert.deepEqual(s.event.fuersSpiel.karten, ['hirte']);
    const h = neu();
    const segenVorher = h.dauerhaft.segen;
    const r = eventGeschenkeUebernehmen(h, s);
    assert.equal(r.segen, 5);
    assert.equal(h.dauerhaft.segen, segenVorher + 5);
    assert.equal(h.dauerhaft.mitarbeiter.hirte.level, 1);
    assert.equal(eventGeschenkeUebernehmen(h, s), null, 'nur einmal');
  });

  test('Konto: Event-Stand reist im Spielstand mit (events) und wird beim Übernehmen zurückgeschrieben', async () => {
    const { standUebernehmen, eventStaendeLesen, hauptStandRoh, EVENT_PRAEFIX } = await import('../js/logik/speicher.js');
    const sp = speicher();
    const s = neuerEventStand(E, EM, IM_EVENT);
    sterneGutschreiben(s, 1234);
    eventSpeichern(E, s, sp, IM_EVENT);
    assert.equal(eventStaendeLesen(sp)[E.id].event.gesammelt, 1234);
    const h = neu();
    const ziel = speicher();
    assert.equal(standUebernehmen({ lauf: h.lauf, dauerhaft: h.dauerhaft, zuletzt: 5, events: eventStaendeLesen(sp) }, null, ziel), true);
    assert.equal(eventLaden(E, EM, ziel, IM_EVENT).event.gesammelt, 1234);
    assert.equal(hauptStandRoh(ziel).zuletzt, 5);
    // unbekannte Events und Nicht-Objekte werden ignoriert
    standUebernehmen({ lauf: h.lauf, dauerhaft: h.dauerhaft, zuletzt: 5, events: { fremd: { a: 1 }, [E.id]: 'kaputt' } }, null, ziel);
    assert.equal(ziel.getItem(EVENT_PRAEFIX + 'fremd'), null);
    assert.equal(eventLaden(E, EM, ziel, IM_EVENT).event.gesammelt, 1234);
  });

  test('0.24.1: alter Event-Stand (Version 1) startet neu, Türchen wieder zu, offene Geschenke bleiben', () => {
    const s = neuerEventStand(E, EM, IM_EVENT);
    sterneGutschreiben(s, 1e9);
    s.lauf.ministries.krippenspiel.stufe = 99;
    s.event.version = 1; s.event.kalender = [1, 2]; s.event.fuersSpiel = { segen: 3, karten: ['hirte'] };
    const r = eventStandPruefen(JSON.parse(JSON.stringify(s)), E, EM, IM_EVENT);
    assert.equal(r.event.gesammelt, 0);
    assert.equal(r.lauf.spenden, 0);
    assert.equal(r.lauf.ministries.krippenspiel.stufe, 1);
    assert.deepEqual(r.event.kalender, []);
    assert.deepEqual(r.event.fuersSpiel, { segen: 3, karten: ['hirte'] });
    const ok = eventStandPruefen(JSON.parse(JSON.stringify(r)), E, EM, IM_EVENT);
    ok.lauf.ministries.krippenspiel.stufe = 5;
    assert.equal(eventStandPruefen(ok, E, EM, IM_EVENT).lauf.ministries.krippenspiel.stufe, 5, 'neuer Stand bleibt');
  });
}

// ===== aus neu033-eventlandschaft.test.mjs =====
{
  // Tests 0.33.0: Event-Landschaft (Wunsch Lukas: Winter-Deko über die ganze Event-Karte statt „unten auf einem Haufen“,
  // mehrere animierte Schneemänner, Start auf dem ersten Ministry). Lage auf dem Bildschirm prüft der Playwright-Prüfer
  // (Rechtecke bei 360/390/440 px), hier nur Form und Verweise der Einträge.

  const PUNKT_ARTEN = ['rauch', 'taube', 'giessen', 'drachen', 'feuer', 'flackern', 'funkeln', 'strahl']; // ab 0.51.0: Rave

  test('Event-Landschaft: jede Event-Welt hat Deko über alle Ministry-Plätze, gültige Einträge', () => {
    for (const ev of EVENTS) {
      const W = EVENT_WELT[ev.bilder];
      assert.ok(W && Array.isArray(W.deko) && W.deko.length >= ev.ministries.length, ev.id);
      const bloecke = new Set();
      for (const k of W.deko) {
        assert.match(k.bild, /^[a-z0-9-]+\.webp$/, k.bild);
        assert.ok(Number.isInteger(k.block) && k.block >= 0 && k.block < ev.ministries.length, `${k.bild} block ${k.block}`);
        assert.ok(['links', 'rechts'].includes(k.seite), k.bild);
        for (const z of ['dy', 'rand', 'breite']) assert.ok(Number.isFinite(k[z]), `${k.bild} ${z}`);
        assert.ok(k.breite > 0 && k.rand >= 0, k.bild);
        if (k.anim) {
          assert.ok(DEKO_GANZ.includes(k.anim.art) || PUNKT_ARTEN.includes(k.anim.art), k.anim.art);
          if (!DEKO_GANZ.includes(k.anim.art)) assert.ok(Number.isFinite(k.anim.x) && Number.isFinite(k.anim.y), k.bild);
        }
        bloecke.add(k.block);
      }
      assert.equal(bloecke.size, ev.ministries.length, 'neben jedem Ministry steht Deko');
      assert.ok(Number.isFinite(W.startMitte));
    }
  });

  test('Event-Landschaft: mehrere Schneemänner, mehrere davon bewegt; neue Winter-Bilder mehrfach', () => {
    const D = EVENT_WELT.weihnachten.deko;
    const schneemaenner = D.filter((k) => k.bild.startsWith('schneemann'));
    assert.ok(schneemaenner.length >= 4);
    assert.ok(schneemaenner.filter((k) => k.anim?.art === 'wackeln').length >= 3);
    for (const b of ['schneemann-2', 'schneemann-3', 'schlitten', 'iglu', 'schneetanne', 'schneehuegel']) {
      assert.ok(D.filter((k) => k.bild === b + '.webp').length >= 2, b);
    }
    // Vorladen: jedes Bild genau einmal
    const pfade = eventDekoPfade('weihnachten');
    assert.equal(new Set(pfade).size, pfade.length);
    assert.ok(pfade.includes('assets/deko/iglu.webp'));
  });

  test('Event-Landschaft: Bewegungen mit Versatz und ohne Bewegung bei prefers-reduced-motion', () => {
    const css = elementeCss();
    const block = css.slice(css.indexOf('0.33.0 Event-Landschaft'));
    for (const art of [...DEKO_GANZ, 'flackern']) assert.match(block, new RegExp(`@keyframes deko-${art}`), art);
    assert.match(block, /prefers-reduced-motion: reduce[\s\S]*\.deko-ganz > img\.asset \{ animation: none; \}/);
    const verz = EVENT_WELT.weihnachten.deko.filter((k) => k.anim?.art === 'wackeln').map((k) => k.anim.verz);
    assert.equal(new Set(verz).size, verz.length, 'Schneemänner wackeln nicht gleichzeitig');
  });
}

// ===== aus neu0352-hotfix.test.mjs =====
{
  // Tests 0.35.2 (Hotfix aus der Aufräum-Analyse): Event-Stand bei falscher Uhr behalten, Belohnung bis 31.12.

  const E = eventFuer('weihnachten-2026');
  const T = REGELN.eventStandBehaltenTage;

  test('0.35.2 B3: Event-Stand wird vor dem Start nie gelöscht (Uhr zurückgestellt)', () => {
    assert.equal(eventStandLoeschbar(E, zeitMs('2026-11-30T12:00:00+01:00'), T), false);
    assert.equal(eventStandLoeschbar(E, zeitMs('2020-01-01T00:00:00+01:00'), T), false);
    assert.equal(eventStandLoeschbar(E, 0, T), false);
  });

  test('0.35.2 B3: kurz nach dem Ende (Uhr vorgestellt, z. B. 26.12.) bleibt der Stand', () => {
    assert.equal(eventLaeuft(E, zeitMs('2026-12-26T12:00:00+01:00')), false);
    assert.equal(eventStandLoeschbar(E, zeitMs('2026-12-26T12:00:00+01:00'), T), false);
    assert.equal(eventStandLoeschbar(E, zeitMs('2026-12-31T23:00:00+01:00'), T), false);
  });

  test('0.35.2 B3: erst behaltenTage nach dem Ende darf gelöscht werden', () => {
    assert.equal(T, 7);
    const ende = zeitMs(E.ende);
    assert.equal(eventStandLoeschbar(E, ende + T * 86400000 - 1, T), false);
    assert.equal(eventStandLoeschbar(E, ende + T * 86400000, T), true);
    assert.equal(eventStandLoeschbar(E, zeitMs('2027-03-01T00:00:00+01:00'), T), true);
  });

  test('0.35.2 B3: kaputte Eingaben löschen nichts', () => {
    assert.equal(eventStandLoeschbar(null, Date.now(), T), false);
    assert.equal(eventStandLoeschbar({ ende: 'kaputt' }, Date.now(), T), false);
    assert.equal(eventStandLoeschbar({ ende: '2026-12-25T18:00:00+01:00' }, zeitMs('2027-03-01T00:00:00+01:00'), -5), true); // negative Tage = 0
  });

  test('0.35.2: Event-Belohnung bis 31.12., nicht vor der Auswertung, ohne belohnungBis wie früher bis ende', () => {
    assert.equal(belohnungZeit(E, zeitMs('2026-12-24T17:59:00+01:00')), false);
    assert.equal(belohnungZeit(E, zeitMs('2026-12-27T10:00:00+01:00')), true);
    assert.equal(belohnungZeit(E, zeitMs('2027-01-01T00:00:00+01:00')), false);
    const alt = { ...E, belohnungBis: undefined };
    assert.equal(belohnungZeit(alt, zeitMs('2026-12-25T17:59:00+01:00')), true);
    assert.equal(belohnungZeit(alt, zeitMs('2026-12-25T18:00:00+01:00')), false);
  });

  test('0.35.2: Event-Stand bleibt mindestens so lange wie die Belohnung abholbar ist', () => {
    assert.ok(zeitMs(E.ende) + T * 86400000 >= zeitMs(E.belohnungBis));
  });

  // ---------- Review 0.35.2: Ranglisten-Belohnung nicht doppelt gutschreiben ----------

  test('0.35.2 Review: „schon abgeholt“ ohne Versuch auf diesem Gerät → nur markieren, keine Gutschrift', () => {
    const haupt = { dauerhaft: {} };
    const ev = { id: 'test-ev' };
    assert.equal(belohnungAntwort(haupt, ev, { ok: true }), 'geben');
    assert.equal(belohnungAntwort(haupt, ev, { ok: false, fehler: 'abgeholt' }), 'markieren');
    assert.equal(belohnungAntwort(haupt, ev, { ok: false, fehler: 'netz' }), 'fehler');
    assert.equal(belohnungAntwort(haupt, ev, null), 'fehler');
    belohnungVersuchMerken(haupt, ev);
    assert.equal(belohnungAntwort(haupt, ev, { ok: false, fehler: 'abgeholt' }), 'geben', 'Antwort ging verloren → nachholen');
    assert.equal(belohnungAntwort(haupt, { id: 'anderes' }, { ok: false, fehler: 'abgeholt' }), 'markieren');
    belohnungNurMarkieren(haupt, ev);
    assert.equal(abgeholtR(haupt, ev), true);
  });
}

// ab 1.18.0 (Stabilitätsrunde): kaputte Zahlen in gespeicherten Event-Quests fliegen raus (wie im Hauptspiel)
test('1.18.0: Event-Quest mit Infinity/NaN als Ziel oder Stand wird ersetzt', async () => {
  const { EVENTS } = await import('../js/inhalte/events/index.js');
  const ev = EVENTS.find((e) => e.quests?.length);
  const ministries = eventMinistries(ev);
  const s = neuerEventStand(ev, ministries);
  eventQuestsSichern(s, ev, ministries);
  const art = s.lauf.quests[0].art;
  s.lauf.quests[0].ziel = Infinity;
  if (s.lauf.quests[1]) s.lauf.quests[1].stand = NaN;
  eventQuestsSichern(s, ev, ministries);
  for (const q of s.lauf.quests) assert.ok(Number.isFinite(q.ziel) && Number.isFinite(q.stand), `${q.art}: ${q.ziel}/${q.stand}`);
  assert.ok(art);
});

test('Event-Sterne gelten erst nach dem Ja des Servers als gemeldet', async () => {
  const { sterneMeldenAntwort } = await import('../js/logik/eventlauf.js');
  const stand = { event: { gesammelt: 900, gemeldet: 100 } };
  sterneMeldenAntwort(stand, 500, null);
  sterneMeldenAntwort(stand, 500, { fehler: 'sitzung' });
  assert.equal(stand.event.gemeldet, 100);
  sterneMeldenAntwort(stand, 500, { ok: true });
  assert.equal(stand.event.gemeldet, 500);
  sterneMeldenAntwort(stand, 300, { ok: true });
  assert.equal(stand.event.gemeldet, 500, 'späte Antwort setzt nicht zurück');
});
