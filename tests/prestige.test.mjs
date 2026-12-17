// Tests zu prestige (zusammengelegt aus tests/neu019, neu023-auto-chance, neu023-zeiten, neu033-erster-lauf). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { autoPreis, autoPreiseFestschreiben, automatisieren, bauen, ertragGesamtProSekunde, kannAutomatisieren, karteAufsteigen, kartenStaerke, kostenFaktoren, kostenStaerke, kostenStaerkeMitCharakteren, prestige, prestigeChanceFaktor, stufenKaufen } from '../js/logik/spiel.js';
import { kostenFaktor, preis, kartenLevelKostenFaktor } from '../js/logik/formeln.js';
import { aktiveMinistries, autoSchwierigkeitZiehen, ersterLaufFaktor, bauFaktor } from '../js/logik/plaetze.js';
import { mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { neueZeiten, zeitAktiv, zeitenAbschliessen, zeitenPruefen, zeitenStarten } from '../js/logik/zeiten.js';
import { saeen } from './hilfen.mjs';
import { paulusBauFaktor } from '../js/logik/paulus.js';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu019.test.mjs =====
{
  // Tests für 0.19.0: Schwierigkeit pro Prestige (Kosten pro Platz nach der Kartenstärke). Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const prestigeBereit = (z) => { z.lauf.ministries[z.lauf.plaetze[z.lauf.plaetze.length - 1]].stufe = REGELN.prestigeAbStufe; };
  const nah = (a, b) => (a === b) || Math.abs(a - b) / b < 1e-9;

  test('Regel: Hochzahl (ab 0.33.0: 1); Kostenfaktor = Stärke^Hochzahl, nie unter 1', () => {
    assert.equal(REGELN.kostenStaerkeHochzahl, 1);
    assert.equal(kostenFaktor(1), 1);
    assert.equal(kostenFaktor(0.5), 1);
    assert.equal(kostenFaktor(NaN), 1);
    assert.ok(nah(kostenFaktor(1000), 1000 ** REGELN.kostenStaerkeHochzahl));
  });

  test('Neuer Spielstand: alle Plätze Kostenfaktor 1, Preise wie in plaetze.js (ab 0.33.0 × Rabatt des ersten Durchlaufs)', () => {
    const z = neu();
    assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 1, 1, 1]);
    const M = aktiveMinistries(z);
    M.forEach((m, i) => {
      assert.equal(m.basisKosten, PLAETZE[i].basisKosten * REGELN.ersterLaufKostenFaktor);
      assert.equal(m.freischaltKosten, PLAETZE[i].freischaltKosten * REGELN.ersterLaufKostenFaktor);
      assert.equal(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * REGELN.ersterLaufKostenFaktor);
    });
  });

  test('Kartenstärke: Ministry-Karte und Charakter (Ertrag × Geschwindigkeit) multiplizieren sich', () => {
    const z = neu();
    const m = MINISTRIES.find((x) => x.id === 'bibel');
    const ma = mitarbeiterFuer('bibel');
    z.dauerhaft.karten.bibel.level = 3;   // ab 0.35.1: Karten-Level zählt nicht mehr (nur die Gabe, nicht in der Kartenstärke)
    z.dauerhaft.mitarbeiter[ma.id] = { level: 2, anzahl: 0 }; // ×1,3 × 2 = ×2,6
    assert.ok(nah(kartenStaerke(z, m), 2.6));
  });

  test('Prestige: jeder Platz bekommt den Kostenfaktor seines Ministrys, Preise steigen entsprechend', () => {
    const z = neu();
    for (const m of MINISTRIES) { z.dauerhaft.karten[m.id].frei = true; z.dauerhaft.karten[m.id].level = 5; }
    prestigeBereit(z);
    prestige(z, MINISTRIES);
    const M = aktiveMinistries(z);
    M.forEach((m, i) => {
      // ab 1.5.1: Ministry-Karte voll, Charaktere gedämpft (REGELN.kostenCharakterHochzahl)
      // ab 1.6.0: × Karten-Level (Lv. 5) auf die Stufen
      const k = kostenFaktor(kostenStaerkeMitCharakteren(z, MINISTRIES.find((x) => x.id === m.id))) * kartenLevelKostenFaktor(5);
      assert.ok(k >= 1);
      assert.ok(nah(z.lauf.kosten[i], k));
      assert.ok(nah(m.basisKosten, PLAETZE[i].basisKosten * k));
      // ab 1.6.0: Bauen und AUTO nur nach der Ministry-Karte (Seltenheit), Charaktere nur auf die Stufen
      const kb = Math.min(k, kostenFaktor(kostenStaerke(MINISTRIES.find((x) => x.id === m.id))));
      assert.ok(nah(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * kb));
      assert.ok(nah(m.freischaltKosten, PLAETZE[i].freischaltKosten * kb * paulusBauFaktor(z) * (m.freischaltFaktor ?? 1)));
      assert.ok(nah(preis(m, 1, 1), PLAETZE[i].basisKosten * k * PLAETZE[i].kostenFaktor));
    });
    assert.deepEqual(kostenFaktoren(z, MINISTRIES), z.lauf.kosten);
  });

  test('ab 1.5.1: Charaktere zählen gedämpft in die Platzkosten', () => {
    const z = neu();
    prestigeBereit(z);
    prestige(z, MINISTRIES);
    for (const id of Object.keys(z.dauerhaft.mitarbeiter)) z.dauerhaft.mitarbeiter[id] = { level: 10, anzahl: 0 };
    let teurer = 0;
    for (const id of z.lauf.plaetze) {
      const m = MINISTRIES.find((x) => x.id === id);
      const karte = kostenStaerke(m);
      const voll = kartenStaerke(z, m);
      const k = kostenStaerkeMitCharakteren(z, m);
      assert.ok(nah(k, karte * Math.pow(Math.max(voll / karte, 1), REGELN.kostenCharakterHochzahl)));
      assert.ok(k >= karte - 1e-9 && k <= Math.max(voll, karte) + 1e-9); // nie billiger als ohne, nie teurer als mit vollen Charakteren
      if (voll > karte * 1.01) { teurer++; assert.ok(k > karte && k < voll); }
    }
    assert.ok(teurer > 0);
  });

  test('ab 1.6.0: Karten-Level verteuert nur die Stufen (+kostenKartenLevelProLevel je Level, linear)', () => {
    const alt = REGELN.kostenKartenLevelProLevel;
    try {
      assert.equal(alt, 0.03, 'Wert Lukas 17.12.2026');
      REGELN.kostenKartenLevelProLevel = 0;
      assert.equal(kartenLevelKostenFaktor(30), 1, '0 = aus');
      REGELN.kostenKartenLevelProLevel = 0.03;
      assert.equal(kartenLevelKostenFaktor(1), 1);
      assert.equal(kartenLevelKostenFaktor(undefined), 1);
      assert.ok(nah(kartenLevelKostenFaktor(10), 1.27));
      assert.ok(nah(kartenLevelKostenFaktor(30), 1.87));
      REGELN.kostenKartenLevelProLevel = 0.3; // Rechnung im Test unten: Lv. 11 → ×4
      const z = neu();
      for (const m of MINISTRIES) { z.dauerhaft.karten[m.id].frei = true; z.dauerhaft.karten[m.id].level = 11; }
      prestigeBereit(z);
      prestige(z, MINISTRIES);
      const M = aktiveMinistries(z);
      M.forEach((m, i) => {
        const ohne = kostenFaktor(kostenStaerkeMitCharakteren(z, MINISTRIES.find((x) => x.id === m.id)));
        assert.ok(nah(z.lauf.kosten[i], ohne * 4), 'Stufen ×4 bei Lv. 11');
        const kb = kostenFaktor(kostenStaerke(MINISTRIES.find((x) => x.id === m.id)));
        assert.ok(nah(m.freischaltKosten, PLAETZE[i].freischaltKosten * kb * paulusBauFaktor(z) * (m.freischaltFaktor ?? 1)), 'Bauen unverändert');
        assert.ok(nah(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * kb), 'AUTO unverändert');
      });
    } finally { REGELN.kostenKartenLevelProLevel = alt; }
  });

  test('ab 1.6.0: erster Durchlauf und Event-Lauf (Kosten 1) bauen weiter ohne Aufschlag', () => {
    const z = neu();
    const M = aktiveMinistries(z);
    M.forEach((m, i) => assert.ok(nah(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * ersterLaufFaktor(z))));
    assert.equal(bauFaktor(MINISTRIES[0], 1), 1);
    assert.equal(bauFaktor(MINISTRIES[0], undefined), 1);
    assert.ok(bauFaktor(MINISTRIES[0], 50) <= 1.1 + 1e-9);
  });

  test('Kostenfaktor bleibt den ganzen Durchlauf fest, auch nach einem Level-up', () => {
    const z = neu();
    prestigeBereit(z);
    prestige(z, MINISTRIES);
    const vorher = [...z.lauf.kosten];
    const id = z.lauf.plaetze[0];
    const m = MINISTRIES.find((x) => x.id === id);
    z.dauerhaft.karten[id].frei = true;
    z.dauerhaft.karten[id].anzahl = 100;
    assert.ok(karteAufsteigen(z, m));
    assert.deepEqual(z.lauf.kosten, vorher);
    assert.equal(aktiveMinistries(z)[0].basisKosten, PLAETZE[0].basisKosten * vorher[0]);
  });

  test('Alter Durchlauf ohne Kostenfaktor (vor 0.19.0) und kaputte Werte → 1', () => {
    const z = neu();
    delete z.lauf.kosten;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 1, 1, 1]);
    z.lauf.kosten = ['x', -5, Infinity, 0.3, 2, null];
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 2, 1, 1]);
  });

  test('Stufen kosten den skalierten Preis, Bauen nur nach der Ministry-Karte (ab 1.6.0)', () => {
    const z = neu();
    z.dauerhaft.prestige = 1; // ab 0.33.0: ohne den Rabatt des allerersten Durchlaufs
    z.lauf.kosten = [10, 10, 1, 1, 1, 1, 1];
    const M = aktiveMinistries(z);
    const kb = kostenFaktor(kostenStaerke(M[1])); // 1 oder 1,1 (Seltenheit), nicht 10
    assert.ok(kb >= 1 && kb < 2);
    assert.ok(nah(M[1].freischaltKosten, PLAETZE[1].freischaltKosten * kb));
    assert.ok(nah(M[0].automatisierenKosten, PLAETZE[0].automatisierenKosten * kostenFaktor(kostenStaerke(M[0]))));
    z.lauf.spenden = M[1].freischaltKosten - 1;
    assert.equal(bauen(z, M[1]), false, 'reicht nicht für den Baupreis');
    z.lauf.spenden += 1;
    assert.equal(bauen(z, M[1]), true);
    assert.equal(z.lauf.spenden, 0);
    z.lauf.spenden = preis(M[0], 1, 1);
    assert.equal(stufenKaufen(z, M[0], 1, () => 0.99).gekauft, 1);
    assert.ok(nah(preis(M[0], 1, 1), PLAETZE[0].basisKosten * 10 * PLAETZE[0].kostenFaktor));
  });
}

// ===== aus neu023-auto-chance.test.mjs =====
{
  // Tests für 0.23.0: AUTO-Preis ans Einkommen gekoppelt, AUTO-Schwierigkeit pro Platz, Prestige-Chance steigt. Ausführen: npm test

  function frisch() {
    const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 7).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    return z;
  }

  test('Verteilung: Platz 1 leicht, übrige 6 je 2× leicht/mittel/knifflig', () => {
    for (let i = 0; i < 20; i++) {
      const l = autoSchwierigkeitZiehen(7);
      assert.equal(l.length, 7);
      assert.equal(l[0], 'leicht');
      const rest = l.slice(1);
      for (const art of ['leicht', 'mittel', 'knifflig']) assert.equal(rest.filter((a) => a === art).length, 2);
    }
    const reihen = new Set(Array.from({ length: 30 }, () => autoSchwierigkeitZiehen(7).join()));
    assert.ok(reihen.size > 1, 'gemischt');
  });

  test('AUTO-Preis = Maximum aus festem Preis und Sekunden × Einkommen', () => {
    const z = frisch();
    z.lauf.autoSchwierigkeit = ['leicht', 'mittel', 'knifflig', 'leicht', 'leicht', 'leicht', 'leicht'];
    const ms = aktiveMinistries(z);
    z.lauf.spenden = 1e12;
    const e = [];
    for (const m of ms) { bauen(z, m); e.push(ertragGesamtProSekunde(z, ms)); }
    assert.ok(e[2] > 0);
    assert.equal(autoPreis(z, ms[0]), ms[0].automatisierenKosten, 'leicht = fester Preis');
    // ab 0.48.0 (Variante B): Preis = Einkommen beim Bauen des Ministrys, spätere Ministries ändern ihn nicht
    assert.equal(autoPreis(z, ms[1]), Math.max(ms[1].automatisierenKosten, REGELN.autoSekunden.mittel * e[1]));
    assert.equal(autoPreis(z, ms[2]), Math.max(ms[2].automatisierenKosten, REGELN.autoSekunden.knifflig * e[2]));
    // Bezahlbarkeit und Abbuchen nutzen denselben Preis
    const p = autoPreis(z, ms[2]);
    z.lauf.spenden = p - 1;
    assert.equal(kannAutomatisieren(z, ms[2]), false);
    z.lauf.spenden = p;
    assert.equal(automatisieren(z, ms[2]), true);
    assert.equal(z.lauf.spenden, 0);
  });

  test('0.48.0: AUTO-Preis bleibt beim Weiterbauen und beim Stufenkauf gleich; alte Stände werden festgeschrieben', () => {
    const z = frisch();
    z.lauf.autoSchwierigkeit = ['leicht', 'knifflig', 'mittel', 'mittel', 'mittel', 'mittel', 'mittel'];
    const ms = aktiveMinistries(z);
    z.lauf.spenden = 1e15;
    bauen(z, ms[1]);
    stufenKaufen(z, ms[0], 30);
    const p = autoPreis(z, ms[1]);
    for (const m of ms.slice(2)) bauen(z, m);
    stufenKaufen(z, ms[1], 30);
    assert.equal(autoPreis(z, ms[1]), p, 'unverändert');
    // alter Spielstand: kein fester Wert → einmal den aktuellen festschreiben, bleibt nach Speichern/Laden
    delete z.lauf.ministries[ms[1].id].autoBasis;
    const live = autoPreis(z, ms[1]);
    assert.ok(live > p);
    assert.equal(autoPreiseFestschreiben(z), true);
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    stufenKaufen(z, ms[2], 30);
    assert.equal(autoPreis(z, ms[1]), live);
    assert.equal(autoPreiseFestschreiben(z), false);
  });

  test('alter Lauf ohne Wert = alles leicht (fester Preis)', () => {
    const z = frisch();
    delete z.lauf.autoSchwierigkeit;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.deepEqual(z.lauf.autoSchwierigkeit, z.lauf.plaetze.map(() => 'leicht'));
    const ms = aktiveMinistries(z);
    z.lauf.spenden = 1e12;
    for (const m of ms) bauen(z, m);
    for (const m of ms) assert.equal(autoPreis(z, m), m.automatisierenKosten);
  });

  test('Prestige-Chance-Faktor: 0 → 1, steigt, langsamer, Maximum 2', () => {
    const n = (x, y) => assert.ok(Math.abs(x - y) < 1e-3, `${x} ≠ ${y}`);
    n(prestigeChanceFaktor(0), 1);
    n(prestigeChanceFaktor(10), 1 + (1 - Math.exp(-0.5)));
    n(prestigeChanceFaktor(20), 1 + (1 - Math.exp(-1)));
    n(prestigeChanceFaktor(40), 1 + (1 - Math.exp(-2)));
    assert.ok(prestigeChanceFaktor(10) - prestigeChanceFaktor(0) > prestigeChanceFaktor(40) - prestigeChanceFaktor(30));
    assert.ok(prestigeChanceFaktor(1000) < 2.0001);
  });

  test('Ultra-Chance steigt mit (gleicher Faktor wie Selten und Sehr Selten)', () => {
    const f = prestigeChanceFaktor(20);
    assert.ok(REGELN.prestigeUltraSelteneChance * f > REGELN.prestigeUltraSelteneChance);
    assert.ok(REGELN.prestigeSelteneChance * f > REGELN.prestigeSelteneChance);
    assert.ok(REGELN.prestigeSehrSelteneChance * f > REGELN.prestigeSehrSelteneChance);
  });
}

// ===== aus neu023-zeiten.test.mjs =====
{
  // Prestige-Zeiten fürs Balancing (ab 0.23.0). Ausführen: npm test

  const dauer = (zeiten, prestige = 1) => ({ prestige, zeiten });

  test('Echtzeit und aktive Zeit in Stunden, danach neu gestartet', () => {
    const d = dauer(neueZeiten(true), 2);
    zeitenStarten(d, 1000);
    for (let i = 0; i < 3600; i++) zeitAktiv(d, 1);
    const z = zeitenAbschliessen(d, 1000 + 7200 * 1000);
    assert.deepEqual(z, { nummer: 2, echtzeitH: 2, aktivH: 1 });
    assert.deepEqual(d.zeiten, { start: 1000 + 7200 * 1000, aktiv: 0, voll: true });
  });

  test('Startzeit wird nur gesetzt, wenn sie fehlt', () => {
    const d = dauer(neueZeiten(true));
    zeitenStarten(d, 500); zeitenStarten(d, 900);
    assert.equal(d.zeiten.start, 500);
  });

  test('unvollständige erste Messung (alter Spielstand) wird nicht gemeldet, die nächste schon', () => {
    const d = dauer(zeitenPruefen(undefined));
    zeitenStarten(d, 0 + 1);
    assert.equal(zeitenAbschliessen(d, 10000), null);
    assert.equal(d.zeiten.voll, true);
    assert.ok(zeitenAbschliessen(d, 20000));
  });

  test('alter Spielstand ohne Feld lädt, neuer Spielstand hat volle Messung', () => {
    const alt = neuDauerhaft(MINISTRIES); delete alt.zeiten;
    ergaenzen(neuerLauf(MINISTRIES), alt, MINISTRIES);
    assert.deepEqual(alt.zeiten, { start: 0, aktiv: 0, voll: false });
    assert.equal(neuDauerhaft(MINISTRIES).zeiten.voll, true);
    assert.deepEqual(zeitenPruefen({ start: 'x', aktiv: -3, voll: 1 }), { start: 0, aktiv: 0, voll: false });
  });
}

// ===== aus neu033-erster-lauf.test.mjs =====
{
  // Tests für 0.33.0 (Balancing-Chat, Wunsch Lukas): Rabatt im allerersten Durchlauf, Schwierigkeit pro Prestige = 1. Ausführen: npm test

  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    return z;
  };

  test('Erster Durchlauf: Bauen, Stufen und AUTO kosten nur den Anteil aus den Regeln, nach dem 1. Prestige wieder alles', () => {
    const f = REGELN.ersterLaufKostenFaktor;
    assert.ok(f > 0 && f <= 1);
    const z = neu();
    assert.equal(ersterLaufFaktor(z), f);
    const erst = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten]);
    z.dauerhaft.prestige = 1;
    assert.equal(ersterLaufFaktor(z), 1);
    const danach = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten]);
    danach.forEach((d, i) => d.forEach((wert, j) => assert.ok(Math.abs(erst[i][j] - wert * f) <= Math.abs(wert) * 1e-9, `Platz ${i + 1}`)));
    // Ertrag und Dauer bleiben gleich
    z.dauerhaft.prestige = 0;
    const a = aktiveMinistries(z)[1];
    z.dauerhaft.prestige = 1;
    const b = aktiveMinistries(z)[1];
    assert.equal(a.basisErtrag, b.basisErtrag);
    assert.equal(a.durchlaufSek, b.durchlaufSek);
  });

  test('Erster Durchlauf: eigene Ministry-Liste (Event-Lauf) bekommt keinen Rabatt', () => {
    const z = neu();
    const eigene = MINISTRIES.map((m) => ({ ...m }));
    const m = aktiveMinistries(z, eigene)[1];
    assert.equal(m.basisKosten, PLAETZE[1].basisKosten);
  });

  test('Schwierigkeit pro Prestige: Hochzahl 1 – Kostenfaktor = Kartenstärke', () => {
    assert.equal(REGELN.kostenStaerkeHochzahl, 1);
    assert.equal(kostenFaktor(3), 3);
    assert.equal(kostenFaktor(0.5), 1);
  });
}
