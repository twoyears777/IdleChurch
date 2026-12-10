// ADMIN – Meldungen & Geschenke (Tabelle idlechurch_meldungen, ab 0.40.4): an einzelne/mehrere/alle Konten, mit Bild, Segen,
// Karten, Booster-Pack oder Ja/Nein-Frage. Das Spiel zeigt sie beim Start/Zurückkommen (nur eingeloggt).
import { admin } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, zahl, meldungPruefen, geschenkText, kartenListe, fehlerText } from '../logik.js';
import { ALLE_CHARAKTERE } from '../../../js/inhalte/mitarbeiter/index.js';
import { MINISTRIES } from '../../../js/inhalte/ministries/index.js';
import { BOOSTER } from '../../../js/inhalte/booster.js';

const KARTEN = kartenListe(ALLE_CHARAKTERE, MINISTRIES);
const SELTEN = { gewoehnlich: 'gewöhnlich', selten: 'selten', sehrSelten: 'sehr selten', ultraSelten: 'ultra selten', episch: 'episch', legendaer: 'legendär', ministry: 'Ministry' };

async function bilderLaden() {
  try {
    const r = await fetch('../dateien.json', { cache: 'no-store' });
    return (await r.json()).dateien.filter((d) => /^assets\/meldungen\/[a-z0-9-]+\.(webp|png|jpg)$/.test(d));
  } catch { return []; }
}

// Empfänger-Auswahl: „Alle“ oder Suche nach Namen (Chips)
function empfaengerWahl(m, neuZeichnen) {
  const chips = h('div', { class: 'chips' });
  const vorschlaege = h('ul', { class: 'vorschlaege', role: 'listbox' });
  const suche = h('input', { class: 'feld', placeholder: 'Name suchen …', 'aria-label': 'Empfänger suchen', autocomplete: 'off' });
  const chipsZeichnen = () => leeren(chips, ...m.empfaenger.map((e) => h('span', { class: 'chip' }, e.name,
    h('button', { class: 'chip-weg', 'aria-label': `${e.name} entfernen`, onclick: () => { m.empfaenger = m.empfaenger.filter((x) => x.id !== e.id); chipsZeichnen(); neuZeichnen(); } }, '×'))));
  let uhr = 0;
  suche.addEventListener('input', () => {
    clearTimeout(uhr);
    uhr = setTimeout(async () => {
      const q = suche.value.trim();
      if (!q) return leeren(vorschlaege);
      const treffer = await admin('spieler_suchen', { suche: q });
      leeren(vorschlaege, ...treffer.slice(0, 8).map((s) => h('li', {}, h('button', { class: 'vorschlag', onclick: () => {
        if (!m.empfaenger.some((e) => e.id === s.id)) m.empfaenger.push({ id: s.id, name: s.name });
        suche.value = ''; leeren(vorschlaege); chipsZeichnen(); neuZeichnen(); suche.focus();
      } }, s.name, h('span', { class: 'leise klein' }, ` · Prestige ${zahl(s.prestige)}`)))));
    }, 250);
  });
  const radio = (wert, text) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'an', value: wert, checked: m.an === wert,
    onchange: () => { m.an = wert; einzeln.hidden = wert === 'alle'; neuZeichnen(); } }), text);
  const einzeln = h('div', { class: 'einzeln', hidden: m.an === 'alle' }, chips, h('div', { class: 'suche-box' }, suche, vorschlaege));
  chipsZeichnen();
  return h('fieldset', { class: 'gruppe' }, h('legend', {}, 'An'), h('div', { class: 'zeile' }, radio('einzeln', 'Bestimmte Spieler'), radio('alle', 'Alle Konten')), einzeln);
}

function kartenWahl(m, neuZeichnen) {
  const liste = h('div', { class: 'chips' });
  const wahl = h('select', { class: 'feld', 'aria-label': 'Karte' }, h('option', { value: '' }, 'Karte wählen …'),
    ...KARTEN.map((k) => h('option', { value: `${k.art}:${k.id}` }, `${k.name} (${SELTEN[k.seltenheit] || k.seltenheit})`)));
  const anzahl = h('input', { class: 'feld kurz', type: 'number', min: 1, max: 100, value: 1, 'aria-label': 'Anzahl' });
  const zeichnen = () => leeren(liste, ...m.karten.map((k, i) => h('span', { class: 'chip' }, `${k.anzahl}× ${KARTEN.find((x) => x.id === k.id && x.art === k.art)?.name || k.id}`,
    h('button', { class: 'chip-weg', 'aria-label': 'Karte entfernen', onclick: () => { m.karten.splice(i, 1); zeichnen(); neuZeichnen(); } }, '×'))));
  const dazu = h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => {
    if (!wahl.value) return;
    const [art, id] = wahl.value.split(':');
    const n = Math.floor(Number(anzahl.value));
    const da = m.karten.find((k) => k.art === art && k.id === id);
    if (da) da.anzahl = Math.min(100, da.anzahl + n); else m.karten.push({ art, id, anzahl: n });
    wahl.value = ''; anzahl.value = 1; zeichnen(); neuZeichnen();
  } }, 'Hinzufügen');
  zeichnen();
  return h('div', {}, h('div', { class: 'zeile' }, wahl, anzahl, dazu), liste);
}

export function vorschau(m) {
  const geschenk = geschenkText({ segen: m.segen, karten: m.karten, booster: m.booster });
  return h('div', { class: 'spiel-meldung' },
    m.bild ? h('img', { src: '../' + m.bild, alt: '', class: 'spiel-meldung-bild' }) : null,
    m.booster ? h('img', { src: `../assets/booster/${m.booster}.webp`, alt: '', class: 'spiel-meldung-bild' }) : null,
    h('h3', {}, m.titel || 'Titel'),
    h('p', {}, m.text || 'Text …'),
    geschenk ? h('p', { class: 'spiel-meldung-geschenk' }, '🎁 ', geschenk) : null,
    m.frage ? h('div', { class: 'zeile mitte' }, h('span', { class: 'spiel-knopf' }, 'Ja'), h('span', { class: 'spiel-knopf zweit' }, 'Nein'))
      : h('div', { class: 'zeile mitte' }, h('span', { class: 'spiel-knopf' }, m.knopf || 'OK')));
}

function verschickt(ziel, liste) {
  if (!liste.length) return leer('Noch keine Meldungen.');
  return h('table', { class: 'tabelle' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Datum'), h('th', {}, 'An'), h('th', {}, 'Titel'), h('th', {}, 'Geschenk'), h('th', {}, 'Status'), h('th', {}, ''))),
    h('tbody', {}, ...liste.map((m) => {
      let weg = null;
      if (!m.gesehen) {
        weg = h('button', { class: 'knopf-link klein gefahr' }, 'Zurückziehen');
        weg.addEventListener('click', aktion(weg, async () => {
          if (!await bestaetigen({ titel: 'Meldung zurückziehen?', text: `„${m.titel}“ an ${m.name}`, knopf: 'Zurückziehen', gefahr: true })) return;
          const r = await admin('meldung_loeschen', { id: m.id });
          if (r?.ok) { hinweis('Zurückgezogen'); await meldungenZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
        }));
      }
      return h('tr', {},
        h('td', { class: 'leise klein' }, datum(m.erstellt)),
        h('td', {}, m.konto ? h('a', { href: `#/spieler/${m.konto}` }, m.name) : '–'),
        h('td', { title: m.text }, m.titel),
        h('td', { class: 'klein' }, geschenkText(m) || '–'),
        h('td', {}, m.gesehen ? marke(m.frage ? `Antwort: ${m.antwort || '–'}` : 'gesehen', 'an') : marke('ungelesen', 'tester')),
        h('td', {}, weg));
    })));
}

export async function meldungenZeigen(ziel, { vorlage } = {}) {
  leeren(ziel, kopf('Meldungen & Geschenke'), laedt());
  const [liste, bilder] = await Promise.all([admin('meldungen'), bilderLaden()]);
  const m = { an: vorlage?.an === 'alle' ? 'alle' : 'einzeln', empfaenger: vorlage?.konten || [], titel: vorlage?.titel || '', text: vorlage?.text || '', knopf: '', bild: '',
    segen: 0, karten: [], booster: '', frage: false };

  const vorschauBox = h('div', { class: 'vorschau-box' });
  const fehlerZeile = h('p', { class: 'fehlertext', role: 'alert' });
  const neuZeichnen = () => { leeren(vorschauBox, vorschau(m)); fehlerZeile.textContent = ''; };
  const feld = (name, el) => { el.addEventListener('input', () => { m[name] = el.type === 'number' ? Math.floor(Number(el.value) || 0) : el.type === 'checkbox' ? el.checked : el.value; neuZeichnen(); }); return el; };

  const senden = h('button', { class: 'knopf gross', type: 'submit' }, 'Verschicken');
  const form = h('form', { class: 'formular', onsubmit: aktion(senden, async (e) => {
    e.preventDefault();
    const daten = { an: m.an, konten: m.empfaenger.map((x) => x.id), titel: m.titel.trim(), text: m.text.trim(), knopf: m.knopf.trim(), bild: m.bild,
      segen: m.segen, karten: m.karten, booster: m.booster, frage: m.frage };
    const fehler = meldungPruefen(daten);
    if (fehler) { fehlerZeile.textContent = fehler; return; }
    const an = m.an === 'alle' ? 'ALLE Konten' : m.empfaenger.map((x) => x.name).join(', ');
    const geschenk = geschenkText(daten);
    if (!await bestaetigen({ titel: 'Meldung verschicken?', text: [`An: ${an}`, `„${daten.titel}“`, geschenk ? `Geschenk: ${geschenk}` : 'Ohne Geschenk',
      'Kann nur zurückgezogen werden, solange sie ungelesen ist.'], knopf: 'Verschicken', gefahr: m.an === 'alle' })) return;
    const r = await admin('meldung_senden', daten);
    if (r?.ok) { hinweis(`Verschickt an ${r.verschickt} Konto/Konten${daten.booster && r.verschickt < (m.an === 'alle' ? Infinity : daten.konten.length) ? ' (wer das Pack schon hat, bekommt es nicht nochmal)' : ''}`); await meldungenZeigen(ziel); }
    else hinweis(fehlerText(r?.fehler), 'fehler');
  }) },
  empfaengerWahl(m, neuZeichnen),
  vorlage?.zitat ? h('blockquote', { class: 'zitat' }, vorlage.zitat) : null,
  h('label', {}, 'Titel', feld('titel', h('input', { class: 'feld', maxlength: 80, value: m.titel, required: true }))),
  h('label', {}, 'Text', feld('text', h('textarea', { class: 'feld', rows: 5, maxlength: 600, value: m.text, required: true }))),
  h('div', { class: 'raster zwei eng' },
    h('label', {}, 'Knopf (leer = „OK“)', feld('knopf', h('input', { class: 'feld', maxlength: 40 }))),
    h('label', {}, 'Bild', feld('bild', h('select', { class: 'feld' }, h('option', { value: '' }, 'kein Bild'), ...bilder.map((b) => h('option', { value: b }, b.split('/').pop())))))),
  h('fieldset', { class: 'gruppe' }, h('legend', {}, 'Geschenk (optional)'),
    h('div', { class: 'raster zwei eng' },
      h('label', {}, 'Segen (0–100.000)', feld('segen', h('input', { class: 'feld', type: 'number', min: 0, max: 100000, value: 0 }))),
      h('label', {}, 'Booster-Pack (je Konto nur 1×)', feld('booster', h('select', { class: 'feld' }, h('option', { value: '' }, 'keins'), ...BOOSTER.map((b) => h('option', { value: b.id }, b.id)))))),
    h('span', { class: 'label' }, 'Karten'), kartenWahl(m, neuZeichnen)),
  h('label', { class: 'radio' }, feld('frage', h('input', { type: 'checkbox' })), 'Ja/Nein-Frage (Antwort siehst du unten)'),
  h('p', { class: 'leise klein' }, 'Geschenke, Booster und Fragen bekommen nur Spieler mit aktueller Version; ältere sehen die Meldung erst nach dem Update.'),
  fehlerZeile, senden);

  leeren(ziel,
    kopf('Meldungen & Geschenke'),
    h('div', { class: 'raster meldung-raster' }, h('div', { class: 'karte' }, h('h2', {}, 'Neue Meldung'), form),
      h('div', { class: 'karte klebend' }, h('h2', {}, 'Vorschau'), h('p', { class: 'leise klein' }, 'Ungefähr so sieht es im Spiel aus.'), vorschauBox)),
    h('h2', {}, 'Verschickt (letzte 300)'),
    verschickt(ziel, liste));
  neuZeichnen();
}
