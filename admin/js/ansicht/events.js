// ADMIN – Events & Tester: Zeiten (Lukas 4b: im Panel verschiebbar), Event-Schalter, Event-Rangliste, Tester-Liste.
// Zeiten gelten auf dem Server sofort (Rangliste/Belohnung) und im Spiel, sobald Schalter „eventzeiten“ an ist (js/logik/eventzeiten.js).
import { admin } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, zahl, zuEingabe, vonEingabe, STUFEN, fehlerText } from '../logik.js';
import { EVENTS } from '../../../js/inhalte/events/index.js';
import { gehe } from '../haupt.js';

const FELDER = [
  { id: 'start', code: 'start', text: 'Start (alle)' },
  { id: 'ende', code: 'ende', text: 'Ende (Knopf + Lauf weg)' },
  { id: 'rangliste_ende', code: 'ranglisteEnde', text: 'Rangliste endet' },
  { id: 'belohnung_bis', code: 'belohnungBis', text: 'Belohnung abholbar bis' },
  { id: 'test_start', code: 'testStart', text: 'Test-Start (nur Tester, optional)' },
  { id: 'ankuendigung_ab', code: 'ankuendigungAb', text: 'Ankündigung ab (optional)' },
];

// Werte fürs Formular: Server-Zeiten, solange im Panel nie geändert für die optionalen Felder die aus dem Code
function zeitVon(e, f) {
  if (e[f.id]) return e[f.id];
  if (!e.zeiten_geaendert) return EVENTS.find((x) => x.id === e.id)?.[f.code] || '';
  return '';
}

function zeitenForm(ziel, e) {
  const felder = FELDER.map((f) => ({ f, el: h('input', { class: 'feld', type: 'datetime-local', value: zuEingabe(zeitVon(e, f)), 'aria-label': f.text }) }));
  const speichern = h('button', { class: 'knopf klein', type: 'submit' }, 'Zeiten speichern');
  return h('form', { class: 'formular', onsubmit: aktion(speichern, async (ev) => {
    ev.preventDefault();
    const daten = { event: e.id };
    for (const { f, el } of felder) daten[f.id] = vonEingabe(el.value);
    if (!daten.start || !daten.ende || !daten.rangliste_ende || !daten.belohnung_bis) return hinweis('Start, Ende, Rangliste und Belohnung sind Pflicht.', 'fehler');
    if (!await bestaetigen({ titel: `Zeiten von „${e.id}“ ändern?`, text: [
      ...FELDER.filter((f) => daten[f.id]).map((f) => `${f.text}: ${datum(daten[f.id])}`),
      'Server (Rangliste, Belohnung) sofort; im Spiel nur bei Schalter „eventzeiten“ an.'], knopf: 'Speichern' })) return;
    const r = await admin('event_zeiten', daten);
    if (r?.ok) { hinweis('Zeiten gespeichert'); await eventsZeigen(ziel); } else hinweis(fehlerText(r?.fehler) + ' (Start < Ende, Rangliste nach Start, Belohnung nach Rangliste)', 'fehler');
  }) },
  h('div', { class: 'raster zwei eng' }, ...felder.map(({ f, el }) => h('label', {}, f.text, el))),
  h('p', { class: 'leise klein' }, 'Alle Zeiten in deutscher Zeit (Europe/Berlin).'),
  speichern);
}

function stufenWahl(ziel, e) {
  if (!e.schalter) return h('span', { class: 'leise klein' }, 'kein Schalter');
  return h('div', { class: 'stufen' }, ...STUFEN.map((st) => {
    const k = h('button', { class: `stufe stufe-${st.id}${e.schalter === st.id ? ' aktiv' : ''}`, 'aria-pressed': String(e.schalter === st.id) }, st.text);
    k.addEventListener('click', aktion(k, async () => {
      if (e.schalter === st.id) return;
      if (!await bestaetigen({ titel: `Event „${e.id}“: ${st.text}?`, text: 'Wirkt im Spiel spätestens nach 1 Minute.', gefahr: st.id === 'aus' })) return;
      const r = await admin('schalter_setzen', { name: 'event:' + e.id, stufe: st.id });
      if (r?.ok) { hinweis('Gesetzt'); await eventsZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }));
    return k;
  }));
}

function eventKarte(ziel, e) {
  const jetzt = Date.now();
  const laeuft = Date.parse(e.start) <= jetzt && jetzt < Date.parse(e.ende);
  const vorbei = Date.parse(e.belohnung_bis) < jetzt;
  const rangliste = h('div', {});
  const ranglisteKnopf = h('button', { class: 'knopf-link klein' }, `Rangliste (${zahl(e.teilnehmer)})`);
  ranglisteKnopf.addEventListener('click', aktion(ranglisteKnopf, async () => {
    const liste = await admin('event_rangliste', { event: e.id });
    leeren(rangliste, liste.length ? h('ol', { class: 'liste' }, ...liste.map((r) => h('li', {}, h('a', { href: `#/spieler/${r.id}` }, r.name),
      r.aus_rangliste ? marke('aus Rangliste', 'aus') : null, h('span', { class: 'zahl' }, `${zahl(Math.floor(r.sterne))} ★`)))) : leer('Keine Teilnehmer.'));
  }));
  return h('article', { class: `karte ${laeuft ? 'laeuft' : ''}` },
    h('div', { class: 'zeile zwischen' }, h('h3', {}, e.id),
      h('div', { class: 'zeile' }, laeuft ? marke('läuft', 'an') : vorbei ? marke('vorbei', 'aus') : marke('geplant / Belohnung'),
        e.zeiten_geaendert ? marke(`Zeiten im Panel geändert ${datum(e.zeiten_geaendert)}`, 'tester') : null)),
    h('p', { class: 'klein' }, `${datum(e.start)} – ${datum(e.ende)} · Rangliste bis ${datum(e.rangliste_ende)} · Belohnung bis ${datum(e.belohnung_bis)}`),
    stufenWahl(ziel, e),
    h('details', {}, h('summary', {}, 'Zeiten ändern'), zeitenForm(ziel, e)),
    ranglisteKnopf, rangliste);
}

export async function eventsZeigen(ziel) {
  leeren(ziel, kopf('Events & Tester'), laedt());
  const d = await admin('events');
  leeren(ziel,
    kopf('Events & Tester', h('button', { class: 'knopf zweit klein', onclick: () => eventsZeigen(ziel) }, 'Neu laden')),
    d.eventzeiten !== 'an' ? h('p', { class: 'hinweis-box' }, `Schalter „eventzeiten“ steht auf „${d.eventzeiten || '–'}“: geänderte Zeiten gelten im Spiel ${d.eventzeiten === 'tester' ? 'nur für Tester' : 'noch nicht'}. `,
      h('a', { href: '#/schalter' }, 'Zu den Schaltern')) : null,
    h('p', { class: 'leise klein' }, 'Neue Events kommen weiter per Update (Inhalte, Bilder, Texte); hier nur Zeiten, Schalter und Rangliste.'),
    d.events.length ? h('div', { class: 'stapel' }, ...d.events.map((e) => eventKarte(ziel, e))) : leer('Keine Events auf dem Server.'),
    h('h2', {}, `Tester (${d.tester.length})`),
    h('p', { class: 'leise klein' }, 'Tester sehen Schalter auf „Nur Tester“ und Events ab Test-Start. Hinzufügen über die Spieler-Seite („Tester machen“).'),
    d.tester.length ? h('ul', { class: 'liste' }, ...d.tester.map((t) => {
      const weg = h('button', { class: 'knopf-link klein gefahr' }, 'entfernen');
      weg.addEventListener('click', aktion(weg, async () => {
        const r = await admin('tester_setzen', { konto: t.id, an: false });
        if (r?.ok) { hinweis(`${t.name} ist kein Tester mehr`); await eventsZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
      }));
      return h('li', {}, h('a', { href: `#/spieler/${t.id}` }, t.name), h('span', { class: 'leise klein' }, `seit ${datum(t.seit)}`), weg);
    })) : leer('Keine Tester.'),
    h('button', { class: 'knopf zweit klein', onclick: () => gehe('spieler') }, 'Tester hinzufügen →'));
}
