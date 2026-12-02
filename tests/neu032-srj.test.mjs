// Tests für 0.32.0 (Paket srj): Salomo (Weisheit), Ruth (Ähren sammeln), Josua (Ministries beim Prestige wählen). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { charakterFuer, BESONDERE, GEWOEHNLICHE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { alleFaktor, verschiedeneKarten, sammlungFaktor, sammlungProzent, nachholen, zeitVergeht, prestige, ertrag } from '../js/logik/spiel.js';
import { ruthWerte, ruthStatus, ruthSammeln, ruthAbholen } from '../js/logik/ruth.js';
import { josuaWerte, josuaNaechsteStufe, josuaStufeAuf, josuaWunsch } from '../js/logik/josua.js';
import { plaetzeZiehen, ziehen, verfuegbareMinistries, anzahlPlaetze, aktiveMinistries } from '../js/logik/plaetze.js';
import { selteneKarte } from '../js/logik/karten.js';
import { DORFRAND } from '../design/dorfrand.js';
import { TEXTE } from '../js/inhalte/texte.js';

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
  assert.equal(Math.round((1 + 40 * sammlungProzent(sa, REGELN.mitarbeiterMaxLevel) / 100) * 100) / 100, 1.56);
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

test('Josua: Stufen je Level und Hinweis auf den nächsten Kartenbonus', () => {
  assert.deepEqual(josuaWerte(0), { ministries: 0, platzWaehlbar: false });
  assert.deepEqual(josuaWerte(1), { ministries: 1, platzWaehlbar: false });
  assert.deepEqual(josuaWerte(3), { ministries: 1, platzWaehlbar: true });
  assert.deepEqual(josuaWerte(5), { ministries: 2, platzWaehlbar: true });
  assert.deepEqual(josuaWerte(REGELN.mitarbeiterMaxLevel), { ministries: 3, platzWaehlbar: true });
  assert.equal(josuaStufeAuf(2), null); // Lv. 2 bringt nichts → Hinweis
  assert.equal(josuaNaechsteStufe(1).abLevel, 3);
  assert.equal(josuaNaechsteStufe(3).abLevel, 5);
  assert.equal(josuaNaechsteStufe(REGELN.mitarbeiterMaxLevel), null);
  assert.equal(TEXTE.charakter.josuaNaechster(5, 'x'), 'Nächster Kartenbonus auf Level 5: x');
  // alle Stufen erreichbar
  for (const s of charakterFuer('josua').josuaStufen) assert.ok(s.abLevel <= REGELN.mitarbeiterMaxLevel);
});

test('plaetzeZiehen: Garantie, Platz, keine Doppelten, ungültige Wünsche ignoriert, ohne Wunsch wie ziehen', () => {
  const topf = MINISTRIES.slice();
  const n = Math.min(PLAETZE.length, topf.length);
  // ohne Wunsch: genau wie ziehen (gleiche Zufallsfolge)
  assert.deepEqual(plaetzeZiehen(topf, n, folge(7)), ziehen(topf, n, folge(7)));
  assert.deepEqual(plaetzeZiehen(topf, n, folge(7), [{ id: 'gibtsnicht' }]), ziehen(topf, n, folge(7)));
  const ziel = topf[topf.length - 1].id;
  for (let s = 1; s < 40; s++) {
    const p = plaetzeZiehen(topf, n, folge(s), [{ id: ziel }]);
    assert.equal(p.length, n);
    assert.ok(p.includes(ziel));
    assert.equal(new Set(p).size, n);
    const q = plaetzeZiehen(topf, n, folge(s), [{ id: ziel, platz: 4 }, { id: topf[0].id, platz: 1 }, { id: ziel }]);
    assert.equal(q[3], ziel);
    assert.equal(q[0], topf[0].id);
    assert.equal(new Set(q).size, n);
  }
  // ohne Platz landet der Wunsch nicht immer auf demselben Platz
  const orte = new Set(Array.from({ length: 30 }, (_, s) => plaetzeZiehen(topf, n, folge(s + 1), [{ id: ziel }]).indexOf(ziel)));
  assert.ok(orte.size > 2);
});

test('Josua: Wunsch wird auf das Level zugeschnitten; Prestige garantiert das gewählte Ministry; Überspringen = zufällig', () => {
  const z = neu();
  const topf = verfuegbareMinistries(MINISTRIES, z.dauerhaft);
  const n = anzahlPlaetze(topf);
  const fremd = MINISTRIES.find((m) => !topf.includes(m));
  // ohne Josua: nichts
  assert.deepEqual(josuaWunsch(z, [{ id: topf[0].id }], topf, n), []);
  z.dauerhaft.mitarbeiter.josua = { level: 1, anzahl: 0 };
  // Lv. 1: nur 1 Ministry, kein Platz; nicht verfügbare werden ignoriert
  const w1 = josuaWunsch(z, [...(fremd ? [{ id: fremd.id }] : []), { id: topf[1].id, platz: 3 }, { id: topf[2].id }], topf, n);
  assert.deepEqual(w1, [{ id: topf[1].id }]);
  // Lv. 3: Platz wählbar; Lv. 5: zwei; doppelte Plätze/ungültige Plätze ignoriert
  z.dauerhaft.mitarbeiter.josua.level = 5;
  const w5 = josuaWunsch(z, [{ id: topf[1].id, platz: 2 }, { id: topf[1].id }, { id: topf[2].id, platz: 2 }, { id: topf[3].id }], topf, n);
  assert.deepEqual(w5, [{ id: topf[1].id, platz: 2 }, { id: topf[2].id }]);
  assert.deepEqual(josuaWunsch(z, [{ id: topf[1].id, platz: 99 }], topf, n), [{ id: topf[1].id }]);
  assert.deepEqual(josuaWunsch(z, 'kaputt', topf, n), []);
  // Prestige mit Wunsch: das gewählte Ministry ist sicher dabei und steht auf dem gewählten Platz
  const wahl = topf[topf.length - 1].id;
  for (let s = 1; s < 15; s++) {
    const x = neu();
    x.dauerhaft.mitarbeiter.josua = { level: 3, anzahl: 0 };
    const letzter = x.lauf.plaetze[x.lauf.plaetze.length - 1];
    x.lauf.ministries[letzter].stufe = REGELN.prestigeAbStufe;
    assert.ok(prestige(x, MINISTRIES, folge(s), [{ id: wahl, platz: 5 }]));
    assert.equal(x.lauf.plaetze[4], wahl);
    assert.equal(new Set(x.lauf.plaetze).size, x.lauf.plaetze.length);
    assert.equal(x.lauf.kosten.length, x.lauf.plaetze.length);
    assert.equal(x.lauf.autoSchwierigkeit.length, x.lauf.plaetze.length);
  }
  // Überspringen (null) = genau wie ohne Josua
  const a = neu(), b = neu();
  b.dauerhaft.mitarbeiter.josua = { level: 10, anzahl: 0 };
  a.dauerhaft.mitarbeiter.josua = { level: 10, anzahl: 0 };
  for (const x of [a, b]) x.lauf.ministries[x.lauf.plaetze[x.lauf.plaetze.length - 1]].stufe = REGELN.prestigeAbStufe;
  prestige(a, MINISTRIES, folge(3), null);
  prestige(b, MINISTRIES, folge(3));
  assert.deepEqual(a.lauf.plaetze, b.lauf.plaetze);
});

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
