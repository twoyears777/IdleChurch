// ADMIN – Spielideen (Tabelle idlechurch_spielideen, ab 1.43.0): Ideen der Spieler für Minispiele lesen, merken, ablehnen, antworten.
// „Ist live“ schickt dem Spieler einmal die 500 Segen als Meldung.
import { adminSpielideen } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, fehlerText } from '../logik.js';
import { gehe, zaehlerHolen } from '../haupt.js';

const STATUS = { offen: 'Neu', gemerkt: 'Gemerkt', live: 'Live', abgelehnt: 'Abgelehnt' };
let filter = 'offen';

function karte(ziel, s) {
  const setzen = async (name, daten, gut) => {
    const r = await adminSpielideen(name, { id: s.id, ...daten });
    if (r?.ok) { hinweis(gut); zaehlerHolen(); await spielideenZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
  };
  const notiz = h('input', { class: 'feld', maxlength: 500, value: s.notiz || '', placeholder: 'Notiz (nur für dich)', 'aria-label': 'Notiz' });
  const knopf = (text, klasse, fn) => { const k = h('button', { class: `knopf ${klasse} klein` }, text); k.addEventListener('click', aktion(k, fn)); return k; };
  const status = (wert, text) => (s.status === wert || s.status === 'live' ? null
    : knopf(text, 'zweit', () => setzen('setzen', { status: wert, notiz: notiz.value.trim() }, STATUS[wert])));
  return h('article', { class: 'karte feedback' },
    h('div', { class: 'zeile zwischen' },
      h('div', { class: 'zeile' }, marke(STATUS[s.status], s.status === 'live' ? 'an' : ''), h('strong', {}, h('a', { href: `#/spieler/${s.konto}` }, s.name)),
        h('span', { class: 'leise klein' }, `#${s.id} · ${datum(s.erstellt)} · Version ${s.version || '–'}`)),
      marke(s.name_ok ? 'Name darf ins Spiel' : 'ohne Namen')),
    h('p', { class: 'feedback-text' }, s.text),
    s.belohnt ? h('p', { class: 'leise klein' }, `500 Segen verschickt: ${datum(s.belohnt)}`) : null,
    h('div', { class: 'zeile' }, notiz, knopf('Notiz speichern', 'zweit', () => setzen('setzen', { notiz: notiz.value.trim() }, 'Notiz gespeichert')),
      h('button', { class: 'knopf zweit klein', onclick: () => gehe('meldungen', { konten: [{ id: s.konto, name: s.name }], titel: 'Zu deiner Minispiel-Idee', text: '', zitat: s.text }) }, 'Antworten'),
      status('offen', 'Wieder neu'), status('gemerkt', 'Merken'), status('abgelehnt', 'Ablehnen'),
      s.status === 'live' ? null : knopf('Ist live → 500 Segen', '', async () => {
        if (await bestaetigen({ titel: `Idee von ${s.name} ist live?`, text: ['Der Spieler bekommt jetzt einmal 500 Segen und die Meldung „Deine Idee ist im Spiel!“.', 'Das kann nicht rückgängig gemacht werden.'], knopf: '500 Segen schicken' })) {
          await setzen('live', {}, '500 Segen verschickt');
        }
      })));
}

export async function spielideenZeigen(ziel) {
  leeren(ziel, kopf('Spielideen'), laedt());
  const liste = await adminSpielideen('liste', { status: filter });
  const reiter = (wert, text) => h('button', { class: `reiter${filter === wert ? ' aktiv' : ''}`, 'aria-pressed': String(filter === wert),
    onclick: () => { filter = wert; spielideenZeigen(ziel); } }, text);
  leeren(ziel,
    kopf('Spielideen', h('button', { class: 'knopf zweit klein', onclick: () => spielideenZeigen(ziel) }, 'Neu laden')),
    h('div', { class: 'zeile filter' }, h('div', { class: 'reiterleiste' }, ...Object.entries(STATUS).map(([wert, text]) => reiter(wert, text)), reiter('', 'Alle'))),
    Array.isArray(liste) && liste.length ? h('div', { class: 'stapel' }, ...liste.map((s) => karte(ziel, s))) : leer('Keine Ideen in dieser Auswahl.'));
}
