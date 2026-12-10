// Tests für 0.33.0 (Wunsch Lukas): Erfolge auf Monate verlängert, Karten als Belohnung, neue Erfolge
// Prestige, Quests, Events in den Top 10, Vogelarten. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { ERFOLGE } from '../js/inhalte/erfolge.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { ALLE_ERFOLGE, erfolgFuer, erfolgWert, erfolgStand, erfolgStufen, erfolgAbholen, erfolgEinsammeln, stufeKarte, belohnung } from '../js/logik/erfolge.js';
import { karteDerStufe } from '../js/logik/karten.js';
import { questSichern, questTruheOeffnen } from '../js/logik/quests.js';
import { belohnungGeben } from '../js/logik/eventlauf.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};
const fest = (w) => () => w;

// Stände bis 0.32.0 (zum Vergleich: vorhandene Stufen dürfen sich nicht ändern)
const ALT = {
  boni: [10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2500, 4000, 6000, 10000, 25000],
  charakter: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 60, 72],
  ministry: [1, 2, 3, 5, 8, 12, 16, 20, 25, 32, 40, 50, 64],
  karten: [25, 50, 75, 100],
  rang: [3, 6, 10, 15, 20, 25, 30, 35, 42, 46],
};
const ALT_BELOHNUNGEN = [1, 1, 2, 2, 3, 3, 5, 5, 8, 8, 10, 12, 15, 20, 25];

test('Erfolge 0.33.0: alte Stufen und Segen unverändert, nur hinten verlängert', () => {
  for (const [id, alt] of Object.entries(ALT)) {
    const e = erfolgFuer(id);
    assert.deepEqual(e.stufen.slice(0, alt.length), alt, id);
    if (id !== 'karten') assert.ok(e.stufen.length > alt.length, `${id} verlängert`);
  }
  assert.deepEqual(ERFOLGE.belohnungen.slice(0, ALT_BELOHNUNGEN.length), ALT_BELOHNUNGEN);
  for (let i = 1; i < ERFOLGE.belohnungen.length; i++) assert.ok(ERFOLGE.belohnungen[i] >= ERFOLGE.belohnungen[i - 1]);
  // keine Karte auf einer schon vorhandenen Stufe (die Belohnung alter Stufen bleibt gleich)
  for (const [id, alt] of Object.entries(ALT)) for (const k of erfolgFuer(id).karten || []) assert.ok(k.stufe > alt.length, `${id} Stufe ${k.stufe}`);
});

test('Erfolge 0.33.0: neue Erfolge mit Texten und Symbol, Karten-Stufen gültig und selten', () => {
  for (const id of ['prestige', 'quests', 'eventTop10', 'voegel']) {
    const e = erfolgFuer(id);
    assert.ok(e, id);
    assert.ok(TEXTE.erfolge[id]?.name && TEXTE.erfolge[id]?.zaehlt, `Text ${id}`);
  }
  assert.deepEqual(erfolgFuer('voegel').stufen, [1, 6, 12, 22, 30, 42, 54]); // ab 0.77.1 halbiert (Wunsch Lukas)
  assert.deepEqual(erfolgFuer('voegel').karten, [{ stufe: 7, seltenheit: 'ultraSelten' }]);
  assert.equal(belohnung(7, erfolgFuer('voegel')), 25); // eigene Segen-Tabelle
  assert.equal(belohnung(7, erfolgFuer('boni')), belohnung(7)); // andere Erfolge: gemeinsame Tabelle
  let anzahl = 0, episch = 0;
  for (const e of ALLE_ERFOLGE) {
    const nrn = (e.karten || []).map((k) => k.stufe);
    assert.equal(new Set(nrn).size, nrn.length, `${e.id}: Stufe doppelt`);
    for (const k of e.karten || []) {
      assert.ok(k.stufe >= 1 && k.stufe <= e.stufen.length, `${e.id}: Stufe ${k.stufe}`);
      assert.ok(['sehrSelten', 'ultraSelten', 'episch'].includes(k.seltenheit), `${e.id}: ${k.seltenheit}`);
      assert.ok(karteDerStufe(k.seltenheit).length > 0, `Karten der Seltenheit ${k.seltenheit}`);
      assert.ok(ERFOLGE.karteErsatzSegen[k.seltenheit] > 0);
      anzahl++; if (k.seltenheit === 'episch') episch++;
    }
  }
  const stufen = ALLE_ERFOLGE.reduce((s, e) => s + e.stufen.length, 0);
  assert.ok(anzahl <= stufen * 0.2, 'Karten nur vereinzelt');
  assert.ok(episch >= 1 && episch <= 5, 'Episch nur ganz vereinzelt');
  // Episch nur sehr spät: in der hinteren Hälfte der Stufen
  for (const e of ALLE_ERFOLGE) for (const k of e.karten || []) if (k.seltenheit === 'episch') assert.ok(k.stufe > e.stufen.length / 2, e.id);
});

test('Erfolge 0.33.0: Zählwerte – Prestige rückwirkend, Quests/Events ab 0, Vogelarten defensiv', () => {
  const z = neu();
  assert.equal(z.dauerhaft.zaehler.quests, 0);
  assert.equal(z.dauerhaft.zaehler.eventTop10, 0);
  z.dauerhaft.prestige = 12; // Spieler mit 12 Prestiges: Stufen 1, 3, 5, 10 sind sofort erreicht
  assert.equal(erfolgWert(z, erfolgFuer('prestige')), 12);
  assert.equal(erfolgStand(z, erfolgFuer('prestige')).erreicht, 4);
  // Vogelarten: Feld fehlt → 0, sonst verschiedene Arten
  delete z.dauerhaft.voegel;
  assert.equal(erfolgWert(z, erfolgFuer('voegel')), 0);
  z.dauerhaft.voegel = 'kaputt';
  assert.equal(erfolgWert(z, erfolgFuer('voegel')), 0);
  z.dauerhaft.voegel = ['spatz', 'amsel', 'amsel'];
  assert.equal(erfolgWert(z, erfolgFuer('voegel')), 2);
  // Sammler-Rang zählt die neuen Erfolge mit
  const rang = erfolgWert(z, erfolgFuer('rang'));
  assert.equal(rang, ERFOLGE.liste.reduce((s, e) => s + erfolgStand(z, e).erreicht, 0));
});

test('Erfolge 0.33.0: alter Spielstand – Zähler fehlen → 0, eingesammelte Stufen bleiben, kaputte Werte repariert', () => {
  const z = neu();
  z.dauerhaft.zaehler = { boni: 120 };
  z.dauerhaft.erfolge = { boni: 4, charakter: 14, ministry: 13, rang: 10, quests: 'x' };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.zaehler.boni, 120);
  assert.equal(z.dauerhaft.zaehler.quests, 0);
  assert.equal(z.dauerhaft.zaehler.eventTop10, 0);
  assert.equal(z.dauerhaft.erfolge.boni, 4);
  assert.equal(z.dauerhaft.erfolge.charakter, 14); // war „fertig“, jetzt kommen weitere Stufen
  assert.equal(z.dauerhaft.erfolge.rang, 10);
  assert.equal(z.dauerhaft.erfolge.quests, 0);
  assert.equal(z.dauerhaft.erfolge.eventTop10, 0);
  z.dauerhaft.zaehler.quests = -5;
  z.dauerhaft.zaehler.eventTop10 = NaN;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.zaehler.quests, 0);
  assert.equal(z.dauerhaft.zaehler.eventTop10, 0);
});

test('Erfolge 0.33.0: Quest-Truhe zählt für „Abgeschlossene Quests“, nur wenn sie aufgeht', () => {
  const z = neu();
  questSichern(z, fest(0));
  assert.equal(questTruheOeffnen(z, 0, fest(0)), null); // noch nicht geschafft
  assert.equal(z.dauerhaft.zaehler.quests, 0);
  z.lauf.quests[0].stand = z.lauf.quests[0].ziel;
  assert.ok(questTruheOeffnen(z, 0, fest(0)));
  assert.equal(z.dauerhaft.zaehler.quests, 1);
  assert.equal(erfolgWert(z, erfolgFuer('quests')), 1);
});

test('Erfolge 0.33.0: Event-Belohnung auf Platz 1–10 zählt einmal, Platz 11+ nicht', () => {
  const event = { id: 'test-event', charaktere: [] };
  const staffel = { segen: 10, ultra: 0, je: 0 };
  const z = neu();
  assert.ok(belohnungGeben(z, event, staffel, fest(0), 11));
  assert.equal(z.dauerhaft.zaehler.eventTop10, 0);
  const z2 = neu();
  assert.ok(belohnungGeben(z2, event, staffel, fest(0), ERFOLGE.eventTopPlatz));
  assert.equal(z2.dauerhaft.zaehler.eventTop10, 1);
  assert.equal(belohnungGeben(z2, event, staffel, fest(0), 1), null); // schon abgeholt → zählt nicht doppelt
  assert.equal(z2.dauerhaft.zaehler.eventTop10, 1);
  assert.ok(belohnungGeben(z2, { id: 'test-event-2', charaktere: [] }, staffel, fest(0), 1));
  assert.equal(erfolgWert(z2, erfolgFuer('eventTop10')), 2);
});

test('Erfolge 0.33.0: Stufe mit Karte gibt Segen + eine Karte der Seltenheit, Ansicht kennt die Karte vorab', () => {
  const z = neu();
  const e = erfolgFuer('prestige');
  const k = e.karten.find((x) => x.seltenheit === 'sehrSelten');
  z.dauerhaft.prestige = e.stufen[k.stufe - 1];
  z.dauerhaft.erfolge.prestige = k.stufe - 1;
  assert.equal(erfolgStand(z, e).naechsteKarte, 'sehrSelten');
  assert.equal(erfolgStufen(z, e)[k.stufe - 1].karte, 'sehrSelten');
  assert.equal(erfolgStufen(z, e)[0].karte, null);
  const segen = z.dauerhaft.segen;
  const r = erfolgAbholen(z, 'prestige', fest(0));
  assert.equal(r.nr, k.stufe);
  assert.equal(r.segen, belohnung(k.stufe));
  assert.equal(z.dauerhaft.segen, segen + belohnung(k.stufe));
  assert.equal(r.karten.length, 1);
  const id = r.karten[0].id;
  assert.ok(karteDerStufe('sehrSelten').some((x) => x.id === id && x.art === r.karten[0].art));
  assert.equal(erfolgAbholen(z, 'prestige', fest(0)), null); // nichts mehr offen
  assert.equal(z.dauerhaft.erfolge.prestige, k.stufe);
});

test('Erfolge 0.33.0: Episch-Stufe gibt einen epischen Charakter; ohne sinnvolle Karte gibt es Ersatz-Segen', () => {
  const z = neu();
  const e = erfolgFuer('prestige');
  const k = e.karten.find((x) => x.seltenheit === 'episch');
  z.dauerhaft.prestige = e.stufen[k.stufe - 1];
  z.dauerhaft.erfolge.prestige = k.stufe - 1;
  const r = erfolgAbholen(z, 'prestige', fest(0));
  assert.equal(r.karten.length, 1);
  assert.equal(r.karten[0].art, 'charakter');
  assert.ok(karteDerStufe('episch').some((x) => x.id === r.karten[0].id));
  assert.ok(z.dauerhaft.mitarbeiter[r.karten[0].id], 'epischer Charakter freigeschaltet');
  // alle Sehr-Selten-Karten auf dem höchsten Level → Ersatz-Segen statt Karte
  const z2 = neu();
  for (const x of karteDerStufe('sehrSelten')) {
    if (x.art === 'charakter') z2.dauerhaft.mitarbeiter[x.id] = { level: 10, anzahl: 0 };
    else z2.dauerhaft.karten[x.id] = { level: 99, frei: true, anzahl: 0 };
  }
  ergaenzen(z2.lauf, z2.dauerhaft, MINISTRIES); // Level auf das Maximum begrenzen
  const ks = e.karten.find((x) => x.seltenheit === 'sehrSelten');
  z2.dauerhaft.prestige = e.stufen[ks.stufe - 1];
  z2.dauerhaft.erfolge.prestige = ks.stufe - 1;
  const r2 = erfolgAbholen(z2, 'prestige', fest(0));
  assert.equal(r2.karten.length, 0);
  assert.equal(r2.segen, belohnung(ks.stufe) + ERFOLGE.karteErsatzSegen.sehrSelten);
  assert.equal(stufeKarte(e, 1), null);
  // erfolgEinsammeln (Simulation, alte Aufrufe) gibt weiter nur den Segen zurück
  const z3 = neu();
  z3.dauerhaft.prestige = 1;
  assert.equal(erfolgEinsammeln(z3, 'prestige'), belohnung(1));
});

test('Erfolge 0.77.1: Vogel-Stufen halbiert – alte eingesammelte Stufen werden einmalig umgerechnet', () => {
  // alte Anzahl eingesammelt (Stufen bis 0.77.0) → neue Anzahl
  const erwartet = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5, 11: 6 };
  for (const [alt, n] of Object.entries(erwartet)) {
    const z = neu();
    delete z.dauerhaft.voegelStufen078; z.dauerhaft.erfolge = { voegel: Number(alt) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.erfolge.voegel, n, `alt ${alt}`);
    assert.equal(z.dauerhaft.voegelStufen078, true);
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); // zweites Laden rechnet nicht noch einmal um
    assert.equal(z.dauerhaft.erfolge.voegel, n, `alt ${alt} zweimal`);
  }
  // neuer Spielstand: nichts umzurechnen
  assert.equal(neuDauerhaft(MINISTRIES).voegelStufen078, true);
});

test('0.83.0 Kritzel-Kirche: Belohnung Platz 1 = Segen + 3 zufällige epische Karten + 10× Kalle (Lukas)', async () => {
  const { eventFuer } = await import('../js/inhalte/events/index.js');
  const { charakterFuer } = await import('../js/inhalte/mitarbeiter/index.js');
  const event = eventFuer('kritzel-2026');
  const [p1, p2, p3] = event.belohnungen;
  assert.deepEqual([p1.episch, p1.karten, p2.episch, p2.karten, p3.episch || 0, p3.karten], [3, { kalle: 10 }, 1, { kalle: 5 }, 0, { kalle: 5 }]);
  const z = neu();
  const r = belohnungGeben(z, event, p1, fest(0), 1);
  assert.equal(z.dauerhaft.mitarbeiter.kalle ? true : r.karten.some((k) => k.id === 'kalle'), true);
  const ids = JSON.stringify(r);
  const epische = Object.keys(z.dauerhaft.mitarbeiter).filter((id) => charakterFuer(id)?.seltenheit === 'episch');
  assert.ok(epische.length >= 1, ids); // fest(0) zieht dreimal dieselbe epische Karte
});
