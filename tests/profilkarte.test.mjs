// Profil-Karte gestalten (ab 0.82.0, Wunsch Lukas 10.12.2026). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { profilKartePruefen, gespielteEvents, hintergrundFrei, eigeneKarten, hintergrundWaehlen, karteUmschalten, vogelWaehlen } from '../js/logik/profilkarte.js';
import { profilAufbereiten } from '../js/logik/spielerprofil.js';
import { neuDauerhaft } from '../js/logik/speicher.js';
import { PROFILKARTE } from '../js/inhalte/profilkarte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { saeen } from './hilfen.mjs';
saeen();

const dauerhaft = () => ({
  karten: { bibel: { level: 3, frei: true }, orgel: { level: 2, frei: false } },
  mitarbeiter: { hanna: { level: 5 }, david: { level: 1 } },
  voegel: ['amsel', 'kohlmeise'],
  eventBelohnungen: {},
  profilKarte: profilKartePruefen(null),
});

test('Prüfen: nur bekannte Werte, höchstens 3 Karten, jede einmal', () => {
  assert.deepEqual(profilKartePruefen(null), { hintergrund: '', karten: [], vogel: '' });
  const pk = profilKartePruefen({
    hintergrund: 'sternennacht', vogel: 'amsel',
    karten: [{ art: 'ministry', id: 'bibel' }, { art: 'ministry', id: 'bibel' }, { art: 'charakter', id: 'gibtsnicht' }, 'x',
      { art: 'charakter', id: 'hanna' }, { art: 'charakter', id: 'david' }, { art: 'ministry', id: 'orgel' }],
  });
  assert.deepEqual(pk.karten, [{ art: 'ministry', id: 'bibel' }, { art: 'charakter', id: 'hanna' }, { art: 'charakter', id: 'david' }]);
  assert.equal(pk.hintergrund, 'sternennacht');
  assert.deepEqual(profilKartePruefen({ hintergrund: 'gold', vogel: 'drache', karten: 'x' }), { hintergrund: '', karten: [], vogel: '' });
});

test('Neuer Spielstand hat eine leere Profil-Karte', () => {
  assert.deepEqual(neuDauerhaft([]).profilKarte, { hintergrund: '', karten: [], vogel: '' });
});

test('Event-Hintergründe nur nach Mitspielen (Lukas: B1), die anderen sofort', () => {
  const d = dauerhaft();
  assert.equal(hintergrundFrei('wiese'), true);
  assert.equal(hintergrundFrei('eisdisco', gespielteEvents(d, {})), false);
  assert.equal(hintergrundWaehlen(d, 'rave', gespielteEvents(d, {})), false);
  assert.equal(hintergrundFrei('eisdisco', gespielteEvents(d, { 'eisdisco-2026': { lauf: {} } })), true);
  d.eventBelohnungen = { 'rave-2026': true };
  assert.equal(hintergrundWaehlen(d, 'rave', gespielteEvents(d, {})), true);
  assert.equal(d.profilKarte.hintergrund, 'rave');
  assert.equal(hintergrundWaehlen(d, 'gibtsnicht', new Set()), false);
});

test('Lieblingskarten: nur eigene, höchstens 3, nochmal antippen = abwählen', () => {
  const d = dauerhaft();
  assert.deepEqual(eigeneKarten(d).map((k) => k.id), ['david', 'hanna', 'bibel']); // orgel ist nicht frei
  assert.equal(karteUmschalten(d, 'ministry', 'orgel'), false);
  assert.equal(karteUmschalten(d, 'ministry', 'bibel'), true);
  assert.equal(karteUmschalten(d, 'charakter', 'hanna'), true);
  assert.equal(karteUmschalten(d, 'charakter', 'david'), true);
  d.karten.orgel.frei = true;
  assert.equal(karteUmschalten(d, 'ministry', 'orgel'), false); // schon 3
  assert.equal(karteUmschalten(d, 'charakter', 'hanna'), true);
  assert.deepEqual(d.profilKarte.karten.map((k) => k.id), ['bibel', 'david']);
});

test('Lieblingsvogel: nur entdeckte; nochmal antippen oder „Kein Vogel“ = keiner', () => {
  const d = dauerhaft();
  assert.equal(vogelWaehlen(d, 'uhu'), false);
  assert.equal(vogelWaehlen(d, 'amsel'), true);
  assert.equal(d.profilKarte.vogel, 'amsel');
  assert.equal(vogelWaehlen(d, 'amsel'), true);
  assert.equal(d.profilKarte.vogel, '');
  vogelWaehlen(d, 'kohlmeise');
  assert.equal(vogelWaehlen(d, ''), true);
  assert.equal(d.profilKarte.vogel, '');
});

const roh = (extra = {}) => ({ name: 'Petra', prestige: 4, platz: 2, stufen: 10, ministries: { bibel: 3 }, charaktere: { hanna: 5, david: 1 }, voegel: ['amsel'], ...extra });
const gestaltet = { hintergrund: 'wiese', vogel: 'amsel', karten: [{ art: 'ministry', id: 'bibel' }, { art: 'charakter', id: 'mia' }] };

test('Profil: ohne Schalter sieht die Karte aus wie bisher', () => {
  const p = profilAufbereiten(roh({ profilKarte: gestaltet }));
  assert.equal(p.hintergrund, '');
  assert.equal(p.vogel, '');
  assert.equal(p.lieblinge, false);
  assert.deepEqual(p.beste.map((k) => k.id), ['david', 'hanna', 'bibel']);
});

test('Profil: Lieblingskarten nur, wenn der Spieler sie laut Server hat; Vogel nur, wenn entdeckt', () => {
  const p = profilAufbereiten(roh({ profilKarte: gestaltet }), { gestaltet: true });
  assert.deepEqual(p.beste, [{ art: 'ministry', id: 'bibel', level: 3 }]); // mia hat er nicht
  assert.equal(p.lieblinge, true);
  assert.equal(p.hintergrund, 'wiese');
  assert.equal(p.vogel, 'amsel');
  assert.equal(profilAufbereiten(roh({ voegel: [], profilKarte: gestaltet }), { gestaltet: true }).vogel, '');
  // alter Server ohne Feld oder Unsinn → automatisch, Standard
  const alt = profilAufbereiten(roh({ profilKarte: 'kaputt' }), { gestaltet: true });
  assert.equal(alt.lieblinge, false);
  assert.equal(alt.hintergrund, '');
});

test('Profil: eigene Karte nimmt die Auswahl von diesem Gerät', () => {
  const p = profilAufbereiten(roh(), { gestaltet: true, eigeneKarte: { hintergrund: 'rave', vogel: 'kohlmeise', karten: [{ art: 'charakter', id: 'hanna' }] }, eigeneVoegel: ['kohlmeise'] });
  assert.equal(p.hintergrund, 'rave');
  assert.equal(p.vogel, 'kohlmeise');
  assert.deepEqual(p.beste.map((k) => k.id), ['hanna']);
});

test('Inhalte, Texte, Schalter und Stil passen zusammen', () => {
  assert.equal(SCHALTER.voreinstellung.profilkarte, false); // erst 'tester'
  const css = readFileSync(new URL('../design/elemente-17h-profilkarte.css', import.meta.url), 'utf8');
  for (const h of PROFILKARTE.hintergruende) {
    assert.ok(typeof TEXTE.profil.hintergruende[h.id] === 'string', h.id);
    if (h.id) assert.ok(css.includes(`[data-hg="${h.id}"]`), h.id);
    if (h.event) assert.ok(TEXTE.events[h.event]?.titel || TEXTE.profil.gesperrtSonder?.[h.id], h.event); // ab 1.0.0: eigene Bedingung (Dreieinigkeit)
  }
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('design/elemente-17h-profilkarte.css'));
});
