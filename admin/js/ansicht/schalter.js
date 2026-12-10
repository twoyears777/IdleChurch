// ADMIN – Schalter (Tabelle idlechurch_schalter, ab 0.79.0). Oben: neue Schalter aus Updates („nur Tester“, noch nie für alle frei)
// → Lukas gibt sie hier frei (Wunsch Lukas 10.12.2026). Jeder Schalter zeigt, was er macht.
import { admin } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, seit, STUFEN, fehlerText } from '../logik.js';
import { zaehlerHolen } from '../haupt.js';

async function setzen(ziel, s, stufe) {
  const text = stufe === 'an' ? 'für alle an' : stufe === 'tester' ? 'nur für Tester an' : 'für alle aus';
  if (!await bestaetigen({ titel: `„${s.name}“ ${text}?`, text: [s.beschreibung || s.notiz || '', 'Wirkt im Spiel spätestens nach 1 Minute.'],
    knopf: stufe === 'aus' ? 'Ausschalten' : 'Ja', gefahr: stufe === 'aus' })) return;
  const r = await admin('schalter_setzen', { name: s.name, stufe });
  if (r?.ok) { hinweis(`„${s.name}“: ${text}`); zaehlerHolen(); await schalterZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
}

function stufenWahl(ziel, s) {
  if (s.name === 'admin') return h('span', { class: 'leise klein' }, 'nur per SQL');
  return h('div', { class: 'stufen', role: 'group', 'aria-label': `Stufe ${s.name}` },
    ...STUFEN.map((st) => {
      const k = h('button', { class: `stufe stufe-${st.id}${s.stufe === st.id ? ' aktiv' : ''}`, 'aria-pressed': String(s.stufe === st.id) }, st.text);
      k.addEventListener('click', aktion(k, () => (s.stufe === st.id ? null : setzen(ziel, s, st.id))));
      return k;
    }));
}

function beschreibungFeld(ziel, s) {
  const text = h('p', { class: 'beschreibung' }, s.beschreibung || h('em', { class: 'leise' }, 'Noch keine Beschreibung.'));
  const knopf = h('button', { class: 'knopf-link klein' }, 'Bearbeiten');
  const box = h('div', {}, text, knopf);
  knopf.addEventListener('click', () => {
    const feld = h('textarea', { class: 'feld', rows: 3, maxlength: 300, value: s.beschreibung || '', 'aria-label': 'Was der Schalter macht' });
    const speichern = h('button', { class: 'knopf klein' }, 'Speichern');
    speichern.addEventListener('click', aktion(speichern, async () => {
      const r = await admin('schalter_text', { name: s.name, beschreibung: feld.value.trim() });
      if (r?.ok) { hinweis('Gespeichert'); await schalterZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }));
    leeren(box, feld, h('div', { class: 'zeile' }, speichern, h('button', { class: 'knopf klein zweit', onclick: () => schalterZeigen(ziel) }, 'Abbrechen')));
    feld.focus();
  });
  return box;
}

function neuKarte(ziel, s) {
  const frei = h('button', { class: 'knopf' }, 'Für alle freigeben');
  frei.addEventListener('click', aktion(frei, () => setzen(ziel, s, 'an')));
  const aus = h('button', { class: 'knopf zweit' }, 'Ausschalten');
  aus.addEventListener('click', aktion(aus, () => setzen(ziel, s, 'aus')));
  return h('article', { class: 'karte neu-schalter' },
    h('div', { class: 'zeile zwischen' }, h('h3', {}, s.notiz || s.name), marke('Neu – nur Tester', 'tester')),
    h('code', { class: 'leise' }, s.name),
    beschreibungFeld(ziel, s),
    h('p', { class: 'leise klein' }, `Seit ${datum(s.geaendert)} für Tester an. Prüf es auf deinem Konto, dann freigeben.`),
    h('div', { class: 'zeile' }, frei, aus));
}

function anlegenForm(ziel) {
  const name = h('input', { class: 'feld', placeholder: 'z. B. neuefunktion', pattern: '[a-z0-9:_-]{1,80}', required: true, 'aria-label': 'Name' });
  const notiz = h('input', { class: 'feld', placeholder: 'Kurzname, z. B. Neue Funktion (0.82.0)', maxlength: 120, 'aria-label': 'Kurzname' });
  const beschr = h('textarea', { class: 'feld', rows: 2, maxlength: 300, placeholder: 'Was macht der Schalter? Was passiert bei „aus“?', 'aria-label': 'Beschreibung' });
  const stufe = h('select', { class: 'feld', 'aria-label': 'Stufe' }, ...STUFEN.map((s) => h('option', { value: s.id, selected: s.id === 'tester' }, s.text)));
  const knopf = h('button', { class: 'knopf', type: 'submit' }, 'Anlegen');
  return h('details', { class: 'karte' }, h('summary', {}, 'Neuen Schalter anlegen'),
    h('p', { class: 'leise klein' }, 'Nur sinnvoll, wenn das Spiel den Namen auch abfragt (js/inhalte/schalter.js). Events: event:<id>.'),
    h('form', { class: 'formular', onsubmit: aktion(knopf, async (e) => {
      e.preventDefault();
      const r = await admin('schalter_anlegen', { name: name.value.trim(), notiz: notiz.value.trim(), beschreibung: beschr.value.trim(), stufe: stufe.value });
      if (r?.ok) { hinweis('Angelegt'); await schalterZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }) }, h('label', {}, 'Name', name), h('label', {}, 'Kurzname', notiz), h('label', {}, 'Was er macht', beschr), h('label', {}, 'Stufe', stufe), knopf));
}

export async function schalterZeigen(ziel) {
  leeren(ziel, kopf('Schalter'), laedt());
  const liste = await admin('schalter');
  const neu = liste.filter((s) => s.neu);
  const rest = liste.filter((s) => !s.neu);
  leeren(ziel,
    kopf('Schalter', h('button', { class: 'knopf zweit klein', onclick: () => schalterZeigen(ziel) }, 'Neu laden')),
    h('p', { class: 'leise' }, 'An = alle Spieler · Nur Tester = Konten in der Tester-Liste · Aus = niemand. Wirkt ohne Update, spätestens nach 1 Minute.'),
    h('h2', {}, `Neu aus Updates (${neu.length})`),
    neu.length ? h('div', { class: 'raster zwei' }, ...neu.map((s) => neuKarte(ziel, s))) : leer('Keine neuen Schalter – alles freigegeben.'),
    h('h2', {}, 'Alle Schalter'),
    h('table', { class: 'tabelle schalter-tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Schalter'), h('th', {}, 'Was er macht'), h('th', {}, 'Stufe'), h('th', {}, 'Geändert'))),
      h('tbody', {}, ...rest.map((s) => h('tr', { class: `stufe-zeile-${s.stufe}` },
        h('td', {}, h('strong', {}, s.notiz || s.name), h('br'), h('code', { class: 'leise klein' }, s.name)),
        h('td', {}, beschreibungFeld(ziel, s)),
        h('td', {}, stufenWahl(ziel, s)),
        h('td', { class: 'leise klein', title: datum(s.geaendert) }, seit(s.geaendert)))))),
    anlegenForm(ziel));
}
