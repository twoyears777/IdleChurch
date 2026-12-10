// Tests zu charaktere (zusammengelegt aus tests/neu018, neu0181, neu021-eva, neu029-pfarrer, neu032-titel, neu032-mose, neu032-paulus, neu032-srj). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, BESONDERE, GEWOEHNLICHE_CHARAKTERE, charakterFuer, mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { ERFOLGE } from '../js/inhalte/erfolge.js';
import { ergaenzen, laden, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { gewoehnlicheKarten, kartenGeben, nochZiehbareKarten, selteneKarte } from '../js/logik/karten.js';
import { ZEIT_KARTEN_CHARAKTERE, zeitSegenPruefen, zeitSegenRest, zeitSpendenAbholen, zeitSpendenBetrag } from '../js/logik/zeitsegen.js';
import { alleFaktor, alleOhneAktiv, bauen, ertrag, ministryBonusFaktor, nachholen, prestige, sammlungFaktor, sammlungProzent, spendenProSekunde, stufenKaufen, verschiedeneKarten, zeitVergeht } from '../js/logik/spiel.js';
import { mitarbeiterBoni } from '../js/logik/formeln.js';
import { aktiveMinistries, aufPlatz } from '../js/logik/plaetze.js';
import { erfolgWert } from '../js/logik/erfolge.js';
import { evaFaktor, evaStarten, evaStatus, evaWerte } from '../js/logik/eva.js';
import { MARKTPLATZ } from '../design/marktplatz.js';
import { DORFRAND, MOSE_DORF } from '../design/dorfrand.js';
import { pfarrerAntippen, pfarrerFaellig, pfarrerLosgehen } from '../js/logik/pfarrer.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { MOSE, mannaBereit, mannaEinsammeln, mannaPakete, mannaStatus, mannaTagVon, mannaWerte } from '../js/logik/mose.js';
import { quelleFuer } from '../js/logik/nutzung.js';
import { PAULUS, paulusAbholen, paulusBauFaktor, paulusLosschicken, paulusStatus, paulusWerte } from '../js/logik/paulus.js';
import { ruthAbholen, ruthSammeln, ruthStatus, ruthWerte } from '../js/logik/ruth.js';
import { josuaNaechsteStufe, josuaStufeAuf, josuaWerte } from '../js/logik/josua.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu018.test.mjs =====
{
  // Tests für 0.18.0: Timotheus, Zachäus, Startbonus ×1,3, Ertrag ×2 pro Level, Erfolg „Gesammelte Karten“. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const A = () => aktiveMinistries(Z);
  let Z = null;
  const t0 = 1_000_000_000_000;
  const timotheus = charakterFuer('timotheus');
  const zachaeus = charakterFuer('zachaeus');

  test('Charaktere der Ministries: Lv. 1 Spenden ×1,3, gerade Level ×2, ungerade Geschwindigkeit ×2', () => {
    assert.deepEqual(mitarbeiterBoni(1), { ertrag: 1.3, geschwindigkeit: 1 });
    assert.deepEqual(mitarbeiterBoni(2), { ertrag: 2.6, geschwindigkeit: 1 });
    assert.deepEqual(mitarbeiterBoni(3), { ertrag: 2.6, geschwindigkeit: REGELN.mitarbeiterGeschwindigkeitFaktor });
  });

  test('Timotheus und Zachäus sind gewöhnlich und kommen aus normalen Ziehungen', () => {
    assert.equal(timotheus.seltenheit, 'gewoehnlich');
    assert.equal(zachaeus.seltenheit, 'gewoehnlich');
    assert.ok(GEWOEHNLICHE_CHARAKTERE.includes(timotheus) && GEWOEHNLICHE_CHARAKTERE.includes(zachaeus));
    const z = neu();
    const ziehbar = nochZiehbareKarten(z).map((k) => k.id);
    assert.ok(ziehbar.includes('timotheus') && ziehbar.includes('zachaeus'));
    assert.ok(gewoehnlicheKarten().some((k) => k.id === 'timotheus'));
    assert.ok(!ZEIT_KARTEN_CHARAKTERE.includes(timotheus), 'Timotheus bringt keine Karten');
    kartenGeben(z, [{ art: 'charakter', id: 'timotheus' }], { freischalten: false });
    assert.equal(z.dauerhaft.mitarbeiter.timotheus.level, 1);
  });

  test('Timotheus: Spenden = automatisierter Ertrag pro Sekunde × 30 min, alle 12 h', () => {
    const z = neu(); Z = z;
    z.dauerhaft.mitarbeiter.timotheus = { level: 1 };
    zeitSegenPruefen(z, t0);
    assert.equal(zeitSegenRest(z, timotheus, t0), 12 * 3600);
    assert.equal(zeitSpendenAbholen(z, timotheus, t0 + 1000, A()), 0, 'noch nicht bereit');
    z.lauf.ministries.bibel.stufe = Math.max(1, z.lauf.ministries.bibel.stufe);
    z.lauf.ministries.bibel.automatisch = true;
    const proSek = spendenProSekunde(z, A()).summe;
    assert.ok(proSek > 0);
    assert.equal(zeitSpendenBetrag(z, timotheus, A()), proSek * 30 * 60);
    const vorher = z.lauf.spenden;
    const t = t0 + 12 * 3600e3;
    assert.equal(zeitSpendenAbholen(z, timotheus, t, A()), proSek * 1800);
    assert.equal(z.lauf.spenden, vorher + proSek * 1800);
    assert.equal(zeitSegenRest(z, timotheus, t), 12 * 3600, 'neuer Countdown');
    z.dauerhaft.mitarbeiter.timotheus.level = 10;
    assert.equal(zeitSpendenBetrag(z, timotheus, A()), proSek * 120 * 60);
    assert.equal(timotheus.zeitSpenden[9].minuten, 360);
  });

  test('Zachäus (ab 0.55.0): Mitarbeiter der Krabbelgruppe („Treuer Diener“), kein Extra-Bonus mehr', () => {
    assert.equal(mitarbeiterFuer('krabbelgruppe'), zachaeus);
    assert.equal(zachaeus.ministry, 'krabbelgruppe');
    assert.ok(!zachaeus.stehtBei && !zachaeus.ministryBonus);
    const z = neu();
    z.dauerhaft.mitarbeiter.zachaeus = { level: 3 };
    assert.equal(ministryBonusFaktor(z, 'krabbelgruppe'), 1);
  });

  test('Erfolg „Gesammelte Karten“: verschiedene Karten im Besitz, erste Stufe 25', () => {
    const e = ERFOLGE.liste.find((x) => x.id === 'karten');
    assert.equal(e.stufen[0], 25);
    const z = neu();
    const frei = Object.values(z.dauerhaft.karten).filter((k) => k.frei === true).length;
    assert.equal(erfolgWert(z, e), frei + Object.keys(z.dauerhaft.mitarbeiter).length);
    z.dauerhaft.mitarbeiter.timotheus = { level: 1, anzahl: 5 };
    assert.equal(erfolgWert(z, e), frei + Object.keys(z.dauerhaft.mitarbeiter).length);
  });
}

// ===== aus neu0181.test.mjs =====
{
  // Tests für 0.18.1 (Lukas, 29.11.2026): Charaktere bekommt man nicht mehr einfach mit einem Ministry dazu –
  // weder beim Bauen noch mit einer Ministry-Karte noch beim Prestige. Nur als eigene Charakter-Karte.
  // Ausnahme (seit 0.16.0, Lukas): ein neuer Spielstand startet mit dem Charakter von Platz 1.

  const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  const charaktere = (z) => Object.keys(z.dauerhaft.mitarbeiter).sort();

  test('Bauen und Stufen kaufen geben keinen Charakter', () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    const vorher = charaktere(z);
    for (const id of z.lauf.plaetze) {
      const m = MINISTRIES.find((x) => x.id === id);
      z.lauf.spenden = 1e15;
      bauen(z, m);
      stufenKaufen(z, m, 30, () => 0.99);
    }
    assert.deepEqual(charaktere(z), vorher);
  });

  test('Ministry-Karten (auch freischaltend) geben keinen Charakter', () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    const vorher = charaktere(z);
    kartenGeben(z, MINISTRIES.map((m) => ({ art: 'ministry', id: m.id })), { freischalten: true });
    kartenGeben(z, MINISTRIES.map((m) => ({ art: 'ministry', id: m.id })));
    assert.deepEqual(charaktere(z), vorher);
  });

  test('Prestige gibt nur Charaktere, deren Karte gezogen wurde – nicht über die neuen Ministries', () => {
    for (const z0 of [0.01, 0.5, 0.99]) {
      const z = laden(MINISTRIES, speicherAttrappe());
      for (const id of z.lauf.plaetze) { z.lauf.spenden = 1e15; bauen(z, MINISTRIES.find((x) => x.id === id)); }
      z.lauf.ministries[z.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
      const vorher = new Set(charaktere(z));
      const r = prestige(z, MINISTRIES, () => z0);
      const gezogen = new Set(r.karten.filter((k) => k.art === 'charakter').map((k) => k.id));
      const dazu = charaktere(z).filter((id) => !vorher.has(id));
      assert.ok(dazu.every((id) => gezogen.has(id)), `zufall ${z0}: ${dazu.join(', ')}`);
    }
  });

  test('Nur ein neuer Spielstand startet mit genau einem Charakter (der von Platz 1)', () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    assert.deepEqual(charaktere(z), [mitarbeiterFuer(z.lauf.plaetze[0]).id]);
  });
}

// ===== aus neu021-eva.test.mjs =====
{
  // Tests für 0.21.0: Eva (Tempo zum Antippen) und Stephanus (Spenden ohne Lobpreis), Marktplatz-Plätze. Ausführen: npm test

  const S = 1000;
  const neu = (plaetze = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)) => {
    const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };

  test('Eva und Stephanus: Seltenheit, kein Ministry, Marktplatz, Kartennummern 021–022', () => {
    const eva = charakterFuer('eva'), st = charakterFuer('stephanus');
    assert.equal(eva.seltenheit, 'ultraSelten');
    assert.equal(st.seltenheit, 'sehrSelten');
    for (const c of [eva, st]) {
      assert.equal(c.ministry, null);
      assert.equal(c.stehtBei, undefined);
      assert.ok(BESONDERE.includes(c) && !GEWOEHNLICHE_CHARAKTERE.includes(c));
    }
    assert.equal(ALLE_CHARAKTERE.indexOf(eva) + 1, 21);
    assert.equal(ALLE_CHARAKTERE.indexOf(st) + 1, 22);
    // ultra selten wie Elia, sehr selten wie Ester
    const z = neu();
    const ultra = new Set(Array.from({ length: 40 }, (_, i) => selteneKarte(z, () => i / 40, 'ultraSelten').id));
    assert.ok(ultra.has('eva') && ultra.has('elia'));
    const sehr = new Set(Array.from({ length: 40 }, (_, i) => selteneKarte(z, () => i / 40, 'sehrSelten').id));
    assert.ok(sehr.has('stephanus') && sehr.has('ester'));
  });

  test('Eva: Dauer und Faktor pro Level abwechselnd (Lv. 2 +2 min, Lv. 3 +0,5 …), Abklingzeit 30 min', () => {
    assert.deepEqual(evaWerte(1), { dauerSek: 300, faktor: 2, abklingSek: 1800 });
    assert.deepEqual(evaWerte(2), { dauerSek: 420, faktor: 2, abklingSek: 1800 });
    assert.deepEqual(evaWerte(3), { dauerSek: 420, faktor: 2.5, abklingSek: 1800 });
    assert.deepEqual(evaWerte(4), { dauerSek: 540, faktor: 2.5, abklingSek: 1800 });
    assert.deepEqual(evaWerte(5), { dauerSek: 540, faktor: 3, abklingSek: 1800 });
    assert.deepEqual(evaWerte(10), { dauerSek: 900, faktor: 4, abklingSek: 1800 });
  });

  test('Eva: ohne Karte nichts; bereit → aktiv → Abklingen → bereit; alter Spielstand ohne evaStart', () => {
    const z = neu();
    const t0 = 1_000_000_000_000;
    assert.equal(evaStatus(z, t0).phase, 'fehlt');
    assert.equal(evaStarten(z, t0), false);
    assert.equal(evaFaktor(z, t0), 1);
    z.dauerhaft.mitarbeiter.eva = { level: 1, anzahl: 0 };
    assert.equal(evaStatus(z, t0).phase, 'bereit');
    assert.ok(evaStarten(z, t0));
    assert.equal(z.dauerhaft.evaStart, t0);
    assert.equal(evaStatus(z, t0 + 100 * S).phase, 'aktiv');
    assert.equal(evaFaktor(z, t0 + 100 * S), 2);
    assert.equal(evaStarten(z, t0 + 100 * S), false, 'nicht während des Boosts');
    assert.equal(evaStatus(z, t0 + 400 * S).phase, 'abklingen');
    assert.equal(evaFaktor(z, t0 + 400 * S), 1);
    assert.equal(evaStarten(z, t0 + 2000 * S), false, 'nicht während der Abklingzeit');
    assert.equal(evaStatus(z, t0 + 2100 * S).phase, 'bereit');
    assert.ok(evaStarten(z, t0 + 2100 * S));
    // Uhr zurückgestellt → abklingen (ab 0.36.0, B9; vorher bereit)
    assert.equal(evaStatus(z, t0).phase, 'abklingen');
    // alter / kaputter Spielstand
    delete z.dauerhaft.evaStart;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.evaStart, 0);
    z.dauerhaft.evaStart = 'kaputt';
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.evaStart, 0);
  });

  test('Eva: wirkt nur in der Spielschleife (Faktor in zeitVergeht), beim Nachholen offline nicht', () => {
    const t0 = 1_000_000_000_000;
    const mitEva = () => {
      const z = neu();
      z.dauerhaft.mitarbeiter.eva = { level: 1, anzahl: 0 };
      evaStarten(z, t0);
      const m = aktiveMinistries(z)[0];
      z.lauf.ministries[m.id].stufe = 1;
      return { z, m };
    };
    // Spielschleife: Fortschritt × Faktor (multipliziert mit dem Tempo-Knopf, Annahme Claude)
    const a = mitEva();
    zeitVergeht(a.z, [a.m], 0.1, 3 * evaFaktor(a.z, t0 + S));
    const b = mitEva();
    zeitVergeht(b.z, [b.m], 0.1, 3);
    assert.ok(Math.abs(a.z.lauf.ministries[a.m.id].fortschritt - 2 * b.z.lauf.ministries[b.m.id].fortschritt) < 1e-9);
    // Nachholen kennt Eva nicht: Ergebnis wie ohne Eva
    const c = mitEva();
    const d = neu();
    const md = aktiveMinistries(d)[0];
    d.lauf.ministries[md.id].stufe = 1;
    for (const z of [c.z, d]) { const m = aktiveMinistries(z)[0]; z.lauf.ministries[m.id].automatisch = true; }
    nachholen(c.z, aktiveMinistries(c.z), t0, t0 + 60 * S);
    nachholen(d, aktiveMinistries(d), t0, t0 + 60 * S);
    assert.ok(d.lauf.spenden > 0);
    assert.equal(c.z.lauf.spenden, d.lauf.spenden);
  });

  test('Stephanus: Spenden aller Ministries ×2 (+0,5/Lv.), nur ohne Lobpreis im Durchlauf', () => {
    const ohne = MINISTRIES.filter((m) => m.id !== 'lobpreis').slice(0, PLAETZE.length).map((m) => m.id);
    const z = neu(ohne);
    assert.equal(alleFaktor(z), 1);
    z.dauerhaft.mitarbeiter.stephanus = { level: 1, anzahl: 0 };
    assert.ok(alleOhneAktiv(z, charakterFuer('stephanus')));
    assert.equal(alleFaktor(z), 2);
    z.dauerhaft.mitarbeiter.stephanus.level = 4;
    assert.equal(alleFaktor(z), 3.5);
    z.dauerhaft.mitarbeiter.maria = { level: 1, anzahl: 0 };
    assert.equal(alleFaktor(z), 3.5 * 1.3, 'multipliziert mit Maria');
    const mit = neu(['lobpreis', ...ohne.slice(1)]);
    mit.dauerhaft.mitarbeiter.stephanus = { level: 1, anzahl: 0 };
    assert.equal(alleOhneAktiv(mit, charakterFuer('stephanus')), false);
    assert.equal(alleFaktor(mit), 1);
  });

  test('Marktplatz: genug feste Plätze für alle Charaktere ohne Ministry (+ Reserve), keine doppelten', () => {
    // ab 0.32.0: Charaktere im Dorfrand (design/dorfrand.js → figuren) stehen nicht auf dem Marktplatz
    const imBereich = BESONDERE.filter((c) => !c.stehtBei && !c.ministry && !DORFRAND.figuren?.some((f) => f.id === c.id));
    assert.ok(MARKTPLATZ.plaetze.length > imBereich.length, 'Reserve-Plätze');
    const ids = MARKTPLATZ.plaetze.filter((p) => p.id).map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const c of imBereich) assert.ok(ids.includes(c.id), c.id);
    for (const p of MARKTPLATZ.plaetze) assert.ok(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
  });

  test('Marktplatz: Uhren (David, Daniel, Timotheus, Abraham, Eva) überlappen sich nicht', () => {
    // Uhr ≈ 66 × 20 px (z. B. „10:39 h“), mittig über dem Kopf (Füße − ca. 90 px), Figur 64 px hoch; geprüft für 320–440 px Weltbreite
    const mitUhr = ['david', 'daniel', 'timotheus', 'abraham', 'eva', 'gabriel', 'kain', 'abel', 'isaak', 'jakob']; // Gabriel ab 0.24.0, Kain/Abel/Isaak/Jakob ab 0.57.0
    for (const breite of [320, 390, 440]) {
      const hoehe = breite * MARKTPLATZ.seitenverhaeltnis;
      const uhren = mitUhr.map((id) => {
        const p = MARKTPLATZ.plaetze.find((q) => q.id === id);
        return { id, x: p.x * breite, y: p.y * hoehe - 90 };
      });
      for (let i = 0; i < uhren.length; i++) {
        for (let j = i + 1; j < uhren.length; j++) {
          const a = uhren[i], b = uhren[j];
          const getrennt = Math.abs(a.x - b.x) >= 66 || Math.abs(a.y - b.y) >= 20;
          assert.ok(getrennt, `${a.id} und ${b.id} bei ${breite} px`);
        }
      }
    }
  });
}

// ===== aus neu029-pfarrer.test.mjs =====
{
  // Tests für 0.29.0: Pfarrer auf der Straße. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    return z;
  };
  const t0 = 1_000_000_000_000;
  const S = 1000;

  test('Pfarrer: Regeln 5 min Abstand, 30 min Pause nach Antippen, 5 Segen', () => {
    assert.equal(REGELN.pfarrerAbstandSek, 300);
    assert.equal(REGELN.pfarrerPauseSek, 1800); // ab 0.33.0 (Balancing, Go Lukas): 30 min statt 10 min
    assert.equal(REGELN.pfarrerSegen, 5); // ab 0.35.0 (Wunsch Lukas): 5 statt 10
  });

  test('Pfarrer: sofort fällig, dann alle 5 min', () => {
    const z = neu();
    assert.equal(pfarrerFaellig(z, t0), true);
    pfarrerLosgehen(z, t0);
    assert.equal(pfarrerFaellig(z, t0 + 299 * S), false);
    assert.equal(pfarrerFaellig(z, t0 + 300 * S), true);
  });

  test('Pfarrer: Antippen gibt einmal 5 Segen, danach 30 min Pause', () => {
    const z = neu();
    const vorher = z.dauerhaft.segen;
    assert.equal(pfarrerAntippen(z, t0), 0, 'ohne Gang kein Segen');
    pfarrerLosgehen(z, t0);
    assert.equal(pfarrerAntippen(z, t0 + 30 * S), 5);
    assert.equal(z.dauerhaft.segen, vorher + 5);
    assert.equal(pfarrerAntippen(z, t0 + 31 * S), 0, 'nur einmal pro Gang');
    assert.equal(pfarrerFaellig(z, t0 + 30 * S + 1799 * S), false);
    assert.equal(pfarrerFaellig(z, t0 + 30 * S + 1800 * S), true);
  });

  test('Pfarrer: alter Gang zählt nicht mehr, Uhr zurück wartet höchstens die Pause', () => {
    const z = neu();
    pfarrerLosgehen(z, t0);
    assert.equal(pfarrerAntippen(z, t0 + (REGELN.pfarrerGangMaxSek + 1) * S), 0);
    z.dauerhaft.pfarrerNaechster = t0 + 10 * 3600 * S;
    assert.equal(pfarrerFaellig(z, t0), true);
  });

  test('Pfarrer: alter Spielstand ohne Werte wird ergänzt', () => {
    const z = neu();
    delete z.dauerhaft.pfarrerNaechster; delete z.dauerhaft.pfarrerUnterwegs;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.pfarrerNaechster, 0);
    assert.equal(z.dauerhaft.pfarrerUnterwegs, 0);
  });
}

// ===== aus neu032-titel.test.mjs =====
{
  // Tests für 0.32.0: Fähigkeits-Titel der Charaktere. Ausführen: npm test

  test('jeder Charakter hat einen Fähigkeits-Titel', () => {
    for (const c of ALLE_CHARAKTERE) {
      const t = TEXTE.faehigkeiten?.[c.id];
      assert.ok(typeof t === 'string' && t.trim().length > 0, `Titel fehlt: ${c.id}`);
    }
  });

  test('gleiche Fähigkeit = gleicher Titel (Ministry-Charaktere)', () => {
    const ids = ['hanna', 'johann', 'jonas', 'gerda', 'mia', 'lena', 'martha', 'tim'];
    assert.equal(new Set(ids.map((i) => TEXTE.faehigkeiten[i])).size, 1);
  });
}

// ===== aus neu032-mose.test.mjs =====
{
  // Tests für 0.32.0: Mose (Episch) – „Versorgung in der Wüste“: Manna 4–12 Uhr, einmal pro Tag. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = (mitMose = true) => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    if (mitMose) z.dauerhaft.mitarbeiter.mose = { level: 1, anzahl: 0 };
    return z;
  };
  const um = (h, m = 0, tag = 10) => new Date(2027, 1, tag, h, m, 0, 0).getTime(); // Gerätezeit, Februar 2027
  const folge = (...werte) => { let i = 0; return () => werte[Math.min(i++, werte.length - 1)]; };

  test('Mose: episch, kein Ministry, Titel und Vers (Wunsch Lukas, wörtlich), im Dorfrand', () => {
    const c = charakterFuer('mose');
    assert.equal(c, MOSE);
    assert.equal(c.seltenheit, 'episch');
    assert.equal(c.ministry, null);
    assert.ok(BESONDERE.includes(c) && !GEWOEHNLICHE_CHARAKTERE.includes(c));
    assert.ok(BESONDERE.indexOf(c) < BESONDERE.findIndex((x) => x.id === 'paulus') || !BESONDERE.some((x) => x.id === 'paulus'));
    assert.equal(TEXTE.faehigkeiten.mose, 'Versorgung in der Wüste');
    assert.equal(TEXTE.welt.moseBlase, 'Der Mensch lebt nicht vom Brot allein, sondern von allem, was aus dem Mund des Herrn hervorgeht.');
    assert.ok(DORFRAND.figuren.some((f) => f.id === 'mose'));
    assert.equal(MOSE_DORF.busch.anim.art, 'feuer');
    assert.equal(quelleFuer('mannaEinsammeln'), 'mose');
  });

  test('Zeitfenster: 03:59 nein, 04:00 ja, 11:59 ja, 12:00 nein (Gerätezeit)', () => {
    const z = neu();
    assert.equal(mannaStatus(z, um(3, 59)).phase, 'frueh');
    assert.equal(mannaStatus(z, um(4, 0)).phase, 'bereit');
    assert.equal(mannaStatus(z, um(11, 59)).phase, 'bereit');
    assert.equal(mannaStatus(z, um(12, 0)).phase, 'vorbei');
    assert.equal(mannaEinsammeln(z, um(3, 59)), null);
    assert.equal(mannaEinsammeln(z, um(12, 0)), null);
    assert.ok(mannaEinsammeln(z, um(4, 0)));
  });

  test('Nur mit Mose', () => {
    const z = neu(false);
    assert.equal(mannaStatus(z, um(8)).phase, 'fehlt');
    assert.equal(mannaBereit(z, um(8)), false);
    assert.equal(mannaEinsammeln(z, um(8)), null);
  });

  test('Einmal pro Kalendertag, am nächsten Morgen wieder; Uhr zurückstellen bringt nichts', () => {
    const z = neu();
    assert.ok(mannaEinsammeln(z, um(9)));
    assert.equal(z.dauerhaft.mannaTag, '2027-02-10');
    assert.equal(mannaStatus(z, um(10)).phase, 'abgeholt');
    assert.equal(mannaEinsammeln(z, um(11, 30)), null);
    assert.equal(mannaStatus(z, um(3, 0, 11)).phase, 'frueh');
    assert.ok(mannaEinsammeln(z, um(4, 0, 11)));
    assert.equal(mannaEinsammeln(z, um(8, 0, 9)), null, 'gestern (Uhr zurück)');
    assert.equal(mannaTagVon(um(23, 59, 1)), '2027-02-01');
  });

  test('Inhalt: Pakete Segen / Spenden / Karten, auch kombiniert, Mengen je Level', () => {
    const w1 = mannaWerte(1);
    assert.deepEqual(w1, { segen: [15, 25], spendenMinuten: [30, 60], karten: [3, 5] });
    const w10 = mannaWerte(10);
    assert.ok(w10.segen[1] > w1.segen[1] && w10.karten[1] >= w1.karten[1]);
    for (let lv = 2; lv <= REGELN.mitarbeiterMaxLevel; lv++) assert.ok(mannaWerte(lv).segen[0] >= mannaWerte(lv - 1).segen[0]);
    // Segen allein: erster Wurf wählt Segen (0), kein zweites Paket (0,9), Menge 15 + …
    const z = neu();
    const vorher = z.dauerhaft.segen;
    const r = mannaEinsammeln(z, um(8), folge(0, 0.9, 0));
    assert.deepEqual(r.pakete, ['segen']);
    assert.equal(r.segen, 15);
    assert.equal(z.dauerhaft.segen, vorher + 15);
    // Karten: dritte Art
    const z2 = neu();
    const r2 = mannaEinsammeln(z2, um(8), folge(0.99, 0.9, 0.5, 0.5));
    assert.deepEqual(r2.pakete, ['karten']);
    assert.ok(r2.karten.reduce((s, k) => s + k.anzahl, 0) >= 3);
    // kombiniert: Spenden + zweites Paket
    assert.equal(mannaPakete(folge(0.5, 0.1, 0)).length, 2);
    const arten = new Set(Array.from({ length: 200 }, () => mannaPakete().join('+')));
    assert.ok(arten.has('segen') && arten.has('spenden') && arten.has('karten'));
    // Spenden = Minuten des aktuellen Einkommens (ohne gebaute Ministries 0, aber kein Fehler)
    const z3 = neu();
    const r3 = mannaEinsammeln(z3, um(8), folge(0.5, 0.9, 0));
    assert.deepEqual(r3.pakete, ['spenden']);
    assert.ok(Number.isFinite(r3.spenden) && r3.spenden >= 0);
  });

  test('Alte Spielstände: mannaTag fehlt/kaputt → leer, gültiger Tag bleibt', () => {
    for (const [roh, soll] of [[undefined, ''], [5, ''], ['gestern', ''], ['2027-02-10', '2027-02-10']]) {
      const z = neu();
      if (roh === undefined) delete z.dauerhaft.mannaTag; else z.dauerhaft.mannaTag = roh;
      ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
      assert.equal(z.dauerhaft.mannaTag, soll, String(roh));
    }
  });
}

// ===== aus neu032-paulus.test.mjs =====
{
  // Tests für 0.32.0: Paulus „Mission“ (Baukosten-Rabatt, Missionsreise mit Segen oder epischer Karte). Ausführen: npm test

  const H = 3600 * 1000;
  const neu = (plaetze = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)) => {
    const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const mitPaulus = (level = 1) => { const z = neu(); z.dauerhaft.mitarbeiter.paulus = { level, anzahl: 0 }; return z; };

  test('Paulus: episch, kein Ministry, Marktplatz, Werte, Titel', () => {
    const p = charakterFuer('paulus');
    assert.equal(p, PAULUS);
    assert.equal(p.seltenheit, 'episch');
    assert.equal(p.ministry, null);
    assert.equal(p.stehtBei, undefined);
    assert.ok(BESONDERE.includes(p) && !GEWOEHNLICHE_CHARAKTERE.includes(p));
    assert.equal(p.paulusMission.reiseStunden, 3);
    assert.equal(p.paulusMission.epischChance, 0.005);
    assert.equal(TEXTE.faehigkeiten.paulus, 'Mission');
    assert.match(TEXTE.welt.paulusBlase, /^Denn den Salat zum Abendessen.*die bestelle ich\.$/);
  });

  test('Paulus: Rabatt steigt je Level, Deckel 40 %, Reise kürzer, nie unter 2 h', () => {
    assert.deepEqual(paulusWerte(1), { rabatt: 0.1, reiseSek: 3 * 3600, segen: [15, 25] });
    assert.equal(paulusWerte(2).rabatt, 0.13);
    assert.ok(paulusWerte(2).reiseSek < paulusWerte(1).reiseSek);
    let vorher = 0;
    for (let lv = 1; lv <= REGELN.mitarbeiterMaxLevel; lv++) {
      const w = paulusWerte(lv);
      assert.ok(w.rabatt >= vorher && w.rabatt <= 0.4, `Lv. ${lv}`);
      assert.ok(w.reiseSek >= 2 * 3600 && w.reiseSek <= 3 * 3600);
      vorher = w.rabatt;
    }
    assert.equal(paulusWerte(50).rabatt, 0.4);
    assert.equal(paulusWerte(50).reiseSek, 2 * 3600);
    assert.deepEqual(paulusWerte(10).segen, [15, 25]); // ab 0.86.0: Segen steigt erst ab Lv. 11
    assert.deepEqual(paulusWerte(30).segen, [24, 40]);
  });

  test('Paulus: Rabatt nur aufs Bauen (nicht Stufen/AUTO) und nur wenn da', () => {
    const ohne = neu();
    const mit = mitPaulus(1);
    const a = aktiveMinistries(ohne)[1], b = aktiveMinistries(mit)[1];
    assert.equal(paulusBauFaktor(ohne), 1);
    assert.ok(Math.abs(b.freischaltKosten - a.freischaltKosten * 0.9) < 1e-6);
    assert.equal(b.basisKosten, a.basisKosten);
    assert.equal(b.automatisierenKosten, a.automatisierenKosten);
    // Bauen zieht den rabattierten Preis ab
    mit.lauf.spenden = b.freischaltKosten;
    assert.ok(bauen(mit, b));
    assert.equal(mit.lauf.spenden, 0);
    // Stufen kosten gleich viel wie ohne Paulus
    mit.lauf.spenden = 1e12; ohne.lauf.spenden = 1e12;
    ohne.lauf.ministries[a.id].stufe = 1;
    stufenKaufen(mit, b, 5); stufenKaufen(ohne, a, 5);
    assert.equal(mit.lauf.spenden, ohne.lauf.spenden);
    // auf Reise: kein Rabatt (auch während er mit der Belohnung wartet)
    assert.ok(paulusLosschicken(mit, 1000));
    assert.equal(paulusBauFaktor(mit), 1);
    assert.equal(aktiveMinistries(mit)[2].freischaltKosten, aktiveMinistries(ohne)[2].freischaltKosten);
    // Event-Lauf: nie Rabatt
    const ev = mitPaulus(1); ev.event = { id: 'x' };
    assert.equal(paulusBauFaktor(ev), 1);
    // aufPlatz ohne Faktor unverändert, ungültiger Faktor = 1
    assert.equal(aufPlatz(MINISTRIES[0], 2).freischaltKosten, PLAETZE[1].freischaltKosten);
    assert.equal(aufPlatz(MINISTRIES[0], 2, 1, 5).freischaltKosten, PLAETZE[1].freischaltKosten);
  });

  test('Paulus: Reiseablauf in echter Zeit (auch offline), Belohnung wartet', () => {
    const z = mitPaulus(1);
    assert.equal(paulusStatus(neu(), 0).phase, 'fehlt');
    assert.equal(paulusStatus(z, 0).phase, 'da');
    assert.equal(paulusAbholen(z, 0, () => 0), null); // nichts abzuholen
    const t0 = 10 * H;
    assert.ok(paulusLosschicken(z, t0));
    assert.equal(paulusLosschicken(z, t0 + 1), false); // schon unterwegs
    let st = paulusStatus(z, t0 + 1 * H);
    assert.equal(st.phase, 'unterwegs');
    assert.ok(Math.abs(st.rest - 2 * 3600) < 1e-6);
    assert.equal(paulusAbholen(z, t0 + 1 * H, () => 0), null);
    // Uhr zurückgestellt: höchstens eine volle Reise Rest
    // (ab 0.69.0 an einer Kopie: der Start wird dann auf jetzt gesetzt = volle Reise ab jetzt, kein Hängen)
    const zurueck = JSON.parse(JSON.stringify(z));
    assert.equal(paulusStatus(zurueck, t0 - H).rest, 3 * 3600);
    assert.equal(zurueck.dauerhaft.paulusReise.start, t0 - H);
    assert.equal(paulusStatus(zurueck, t0 + 2 * H).phase, 'zurueck', 'nach 3 h echter Zeit zurück, nicht erst ab t0 + 3 h');
    // Spielstand speichern/laden während der Reise (offline): Start bleibt, nach 3 h zurück
    const roh = JSON.parse(JSON.stringify(z));
    ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES);
    assert.deepEqual(roh.dauerhaft.paulusReise, { start: t0 });
    assert.equal(paulusStatus(roh, t0 + 3 * H).phase, 'zurueck');
    // Belohnung verfällt nicht: auch nach Tagen noch da
    assert.equal(paulusStatus(roh, t0 + 100 * H).phase, 'zurueck');
    const segenVorher = roh.dauerhaft.segen;
    const r = paulusAbholen(roh, t0 + 100 * H, () => 0.5);
    assert.equal(r.karten.length, 0);
    assert.ok(r.segen >= 15 && r.segen <= 25); // ab 0.33.0 (Balancing, Go Lukas): 15–25 statt 40–60
    assert.equal(roh.dauerhaft.segen, segenVorher + r.segen);
    assert.equal(roh.dauerhaft.paulusReise, null);
    assert.equal(paulusStatus(roh, t0 + 100 * H).phase, 'da');
    assert.equal(paulusBauFaktor(roh), 0.9); // Rabatt wieder an
    // Segen-Grenzen mit festem Zufall
    for (const [w, s] of [[0.999, 25], [0.0051, 15]]) {
      const y = mitPaulus(1); paulusLosschicken(y, 0);
      assert.equal(paulusAbholen(y, 3 * H, () => w).segen, s);
    }
    // höheres Level: kürzere Reise
    const k = mitPaulus(10); paulusLosschicken(k, 0);
    assert.equal(paulusStatus(k, 2.2 * H).phase, 'zurueck');
  });

  test('Paulus: 0,5 % epische Karte über epischeKarte + kartenGeben', () => {
    const z = mitPaulus(1);
    paulusLosschicken(z, 0);
    const folge = [0.004, 0]; // erster Wurf < 0,5 % → epische Karte, zweiter wählt die Karte
    const segenVorher = z.dauerhaft.segen;
    const r = paulusAbholen(z, 3 * H, () => folge.shift() ?? 0);
    assert.equal(r.segen, 0);
    assert.equal(r.karten.length, 1);
    const k = r.karten[0];
    assert.equal(k.art, 'charakter');
    assert.equal(charakterFuer(k.id).seltenheit, 'episch');
    assert.ok(z.dauerhaft.mitarbeiter[k.id]);
    assert.equal(z.dauerhaft.segen, segenVorher);
    // knapp drüber: Segen
    const y = mitPaulus(1); paulusLosschicken(y, 0);
    assert.ok(paulusAbholen(y, 3 * H, () => 0.005).segen > 0);
    // alle epischen Karten auf dem höchsten Level → Segen statt Karte
    const v = mitPaulus(REGELN.mitarbeiterMaxLevel);
    for (const c of BESONDERE.filter((c) => c.seltenheit === 'episch')) v.dauerhaft.mitarbeiter[c.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
    paulusLosschicken(v, 0);
    const rv = paulusAbholen(v, 3 * H, () => 0);
    assert.equal(rv.karten.length, 0);
    assert.equal(rv.segen, 24); // ab 0.86.0: Lv. 30 = 20 Level über 10 × 3 % → 15 × 1,6
  });

  test('Paulus: alte und kaputte Spielstände', () => {
    for (const alt of [undefined, null, 5, 'x', [], {}, { start: -3 }, { start: 'a' }]) {
      const z = neu();
      if (alt === undefined) delete z.dauerhaft.paulusReise; else z.dauerhaft.paulusReise = alt;
      ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
      assert.equal(z.dauerhaft.paulusReise, null);
    }
  });
}

// ===== aus neu032-srj.test.mjs =====
{
  // Tests für 0.32.0 (Paket srj): Salomo (Weisheit), Ruth (Ähren sammeln), Josua (bis 0.34.0 Ministries beim Prestige wählen, ab 0.35.0 Prüfungen würfeln). Ausführen: npm test

  const MIN = 60 * 1000;
  const neu = (plaetze = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)) => {
    const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  // Zufall, der immer dieselbe Folge liefert
  const folge = (start = 1) => { let x = start; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };

  test('Salomo, Ruth, Josua: Seltenheit, kein Ministry, über die Seltenheit im Topf, Dorfrand, Titel', () => {
    const sa = charakterFuer('salomo'), ru = charakterFuer('ruth'), jo = charakterFuer('josua');
    assert.equal(sa.seltenheit, 'ultraSelten');
    assert.equal(ru.seltenheit, 'sehrSelten');
    assert.equal(jo.seltenheit, 'ultraSelten');
    for (const c of [sa, ru, jo]) {
      assert.equal(c.ministry, null);
      assert.equal(c.stehtBei, undefined);
      assert.ok(BESONDERE.includes(c) && !GEWOEHNLICHE_CHARAKTERE.includes(c));
      assert.ok(DORFRAND.figuren.some((f) => f.id === c.id), c.id + ' steht im Dorfrand');
      assert.ok(TEXTE.faehigkeiten[c.id]);
    }
    // Reihenfolge in BESONDERE: salomo, ruth vor paulus, josua danach
    const i = (id) => BESONDERE.findIndex((c) => c.id === id);
    assert.ok(i('salomo') < i('ruth') && i('ruth') < i('josua'));
    const z = neu();
    const ultra = new Set(Array.from({ length: 80 }, (_, k) => selteneKarte(z, () => k / 80, 'ultraSelten').id));
    assert.ok(ultra.has('salomo') && ultra.has('josua'));
    const sehr = new Set(Array.from({ length: 80 }, (_, k) => selteneKarte(z, () => k / 80, 'sehrSelten').id));
    assert.ok(sehr.has('ruth'));
  });

  test('Salomo: Faktor nach verschiedenen Karten, in alleFaktor/Ertrag und offline', () => {
    const z = neu();
    const sa = charakterFuer('salomo');
    const ohne = alleFaktor(z);
    const ertragOhne = ertrag(z, aktiveMinistries(z)[0]);
    z.dauerhaft.mitarbeiter.salomo = { level: 1, anzahl: 0 };
    const n = verschiedeneKarten(z.dauerhaft);
    assert.equal(n, Object.values(z.dauerhaft.karten).filter((k) => k.frei).length + Object.keys(z.dauerhaft.mitarbeiter).length);
    assert.equal(sammlungProzent(sa, 1), 0.5); // ab 0.33.0 (Balancing, Go Lukas): 0,5 % + 0,1 je Level statt 1 % + 0,25
    assert.ok(Math.abs(sammlungProzent(sa, 5) - 0.9) < 1e-9);
    assert.equal(sammlungFaktor(z, sa), Math.round((1 + n * 0.5 / 100) * 100) / 100);
    assert.ok(Math.abs(alleFaktor(z) - ohne * sammlungFaktor(z, sa)) < 1e-9);
    assert.ok(ertrag(z, aktiveMinistries(z)[0]) > ertragOhne);
    // neue Karte → mehr Bonus
    const vorher = sammlungFaktor(z, sa);
    z.dauerhaft.mitarbeiter.ester = { level: 1, anzahl: 0 };
    assert.ok(sammlungFaktor(z, sa) > vorher);
    // offline: Nachholen mit Salomo bringt mehr als ohne
    const a = neu(), b = neu();
    for (const x of [a, b]) { const id = x.lauf.plaetze[0]; x.lauf.ministries[id].automatisch = true; }
    b.dauerhaft.mitarbeiter.salomo = { level: 10, anzahl: 0 };
    const va = nachholen(a, aktiveMinistries(a), 1, 1 + 3600 * 1000).verdient;
    const vb = nachholen(b, aktiveMinistries(b), 1, 1 + 3600 * 1000).verdient;
    assert.ok(vb > va);
    // Lv. 10 bei 40 Karten: ×1,56 (ab 0.33.0, Balancing, Go Lukas; vorher ×2,3)
    assert.equal(Math.round((1 + 40 * sammlungProzent(sa, 10) / 100) * 100) / 100, 1.56);
    // ab 0.86.0: Lv. 30 = halbe Steigerung weiter (0,5 + 0,9 + 1,0 = 2,4 % je Karte) → ×1,96
    assert.equal(Math.round((1 + 40 * sammlungProzent(sa, REGELN.mitarbeiterMaxLevel) / 100) * 100) / 100, 1.96);
  });

  test('Ruth: Werte je Level, nie unter der Mindest-Abklingzeit', () => {
    assert.deepEqual(ruthWerte(1), { faktor: 1, abklingSek: 15 * 60 });
    assert.deepEqual(ruthWerte(2), { faktor: 1.25, abklingSek: 15 * 60 });
    assert.deepEqual(ruthWerte(3), { faktor: 1.25, abklingSek: 14 * 60 });
    assert.deepEqual(ruthWerte(10), { faktor: 2.25, abklingSek: 11 * 60 });
    assert.ok(ruthWerte(99).abklingSek >= 8 * 60);
  });

  test('Ruth: sammelt nur von Hand eingesammelte Spenden, nicht im Abklingen; Auszahlung startet Abklingzeit', () => {
    const z = neu();
    const jetzt = 1_000_000_000;
    // ohne Ruth passiert nichts
    assert.equal(ruthSammeln(z, 100, jetzt), 0);
    assert.equal(ruthStatus(z, jetzt).phase, 'fehlt');
    z.dauerhaft.mitarbeiter.ruth = { level: 1, anzahl: 0 };
    assert.equal(ruthStatus(z, jetzt).phase, 'sammelt');
    // leerer Vorrat: Antippen tut nichts (Karte öffnet sich)
    assert.equal(ruthAbholen(z, jetzt), 0);
    assert.equal(z.dauerhaft.ruthBereitAb, 0);
    assert.equal(ruthSammeln(z, 100, jetzt), 100);
    assert.equal(ruthSammeln(z, 50, jetzt), 50);
    assert.equal(z.lauf.ruthVorrat, 150);
    // AUTO-Erträge und Nachholen zählen nicht
    const id = z.lauf.plaetze[0];
    z.lauf.ministries[id].automatisch = true;
    zeitVergeht(z, aktiveMinistries(z), 600);
    nachholen(z, aktiveMinistries(z), jetzt, jetzt + 3600 * 1000);
    assert.equal(z.lauf.ruthVorrat, 150);
    // Auszahlen
    const spenden = z.lauf.spenden;
    assert.equal(ruthAbholen(z, jetzt), 150);
    assert.equal(z.lauf.spenden, spenden + 150);
    assert.equal(z.lauf.ruthVorrat, 0);
    assert.equal(ruthStatus(z, jetzt + MIN).phase, 'abklingen');
    // im Abklingen wird nicht gesammelt
    assert.equal(ruthSammeln(z, 100, jetzt + MIN), 0);
    assert.equal(z.lauf.ruthVorrat, 0);
    assert.equal(ruthAbholen(z, jetzt + MIN), 0);
    // nach 15 min sammelt sie wieder
    assert.equal(ruthStatus(z, jetzt + 15 * MIN).phase, 'sammelt');
    assert.equal(ruthSammeln(z, 10, jetzt + 15 * MIN), 10);
    // Uhr des Geräts zurückgestellt: gilt als bereit
    z.dauerhaft.ruthBereitAb = jetzt + 10 * 3600 * 1000;
    assert.equal(ruthStatus(z, jetzt).phase, 'sammelt');
    // höheres Level: Faktor
    z.dauerhaft.mitarbeiter.ruth.level = 4;
    z.dauerhaft.ruthBereitAb = 0;
    z.lauf.ruthVorrat = 0;
    assert.equal(ruthSammeln(z, 100, jetzt), 150);
  });

  test('Ruth: Vorrat gehört zum Durchlauf (Prestige setzt ihn zurück), Abklingzeit bleibt', () => {
    const z = neu();
    z.dauerhaft.mitarbeiter.ruth = { level: 1, anzahl: 0 };
    z.lauf.ruthVorrat = 500;
    z.dauerhaft.ruthBereitAb = 12345;
    const letzter = z.lauf.plaetze[z.lauf.plaetze.length - 1];
    z.lauf.ministries[letzter].stufe = REGELN.prestigeAbStufe;
    assert.ok(prestige(z, MINISTRIES, folge()));
    assert.equal(z.lauf.ruthVorrat, 0);
    assert.equal(z.dauerhaft.ruthBereitAb, 12345);
  });

  test('Josua: Stufen je Level und Hinweis auf den nächsten Kartenbonus (ab 0.35.0: neu würfeln/streichen)', () => {
    assert.deepEqual(josuaWerte(0), { neuWuerfeln: 0, streichen: 0 });
    assert.deepEqual(josuaWerte(1), { neuWuerfeln: 1, streichen: 0 });
    assert.deepEqual(josuaWerte(3), { neuWuerfeln: 2, streichen: 0 });
    assert.deepEqual(josuaWerte(5), { neuWuerfeln: 2, streichen: 1 });
    assert.deepEqual(josuaWerte(10), { neuWuerfeln: 3, streichen: 1 });
    assert.deepEqual(josuaWerte(20), { neuWuerfeln: 4, streichen: 1 }); // ab 0.86.0
    assert.deepEqual(josuaWerte(REGELN.mitarbeiterMaxLevel), { neuWuerfeln: 4, streichen: 2 });
    assert.equal(josuaStufeAuf(2), null); // Lv. 2 bringt nichts → Hinweis
    assert.equal(josuaNaechsteStufe(1).abLevel, 3);
    assert.equal(josuaNaechsteStufe(3).abLevel, 5);
    assert.equal(josuaNaechsteStufe(REGELN.mitarbeiterMaxLevel), null);
    assert.equal(TEXTE.charakter.josuaNaechster(5, 'x'), 'Nächster Kartenbonus auf Level 5: x');
    // alle Stufen erreichbar
    for (const s of charakterFuer('josua').josuaStufen) assert.ok(s.abLevel <= REGELN.mitarbeiterMaxLevel);
  });

  // Josua-Auswahl beim Prestige (0.32.0–0.34.0) ist ab 0.35.0 durch die freie Auswahl ersetzt: Tests in tests/neu035-auswahl.test.mjs

  test('Alte Spielstände ohne Ruth-Felder bleiben lesbar', () => {
    const z = neu();
    delete z.lauf.ruthVorrat;
    delete z.dauerhaft.ruthBereitAb;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.lauf.ruthVorrat, 0);
    assert.equal(z.dauerhaft.ruthBereitAb, 0);
    z.lauf.ruthVorrat = 'kaputt';
    z.dauerhaft.ruthBereitAb = -5;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.lauf.ruthVorrat, 0);
    assert.equal(z.dauerhaft.ruthBereitAb, 0);
    z.lauf.ruthVorrat = 77;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.lauf.ruthVorrat, 77);
  });
}
