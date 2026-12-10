// ADMIN – Feedback (Tabelle idlechurch_feedback, ab 0.23.0): lesen, Notiz, erledigt, direkt antworten (Meldung).
import { admin } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, aktion, marke } from './dom.js';
import { datum, fehlerText } from '../logik.js';
import { gehe, zaehlerHolen } from '../haupt.js';

const filter = { status: 'offen', art: '' };

function karte(ziel, f) {
  const notiz = h('input', { class: 'feld', maxlength: 500, value: f.notiz || '', placeholder: 'Notiz (nur für dich)', 'aria-label': 'Notiz' });
  const erledigt = h('button', { class: f.erledigt ? 'knopf zweit klein' : 'knopf klein' }, f.erledigt ? 'Wieder offen' : 'Erledigt');
  erledigt.addEventListener('click', aktion(erledigt, async () => {
    const r = await admin('feedback_setzen', { id: f.id, erledigt: !f.erledigt, notiz: notiz.value.trim() });
    if (r?.ok) { hinweis(f.erledigt ? 'Wieder offen' : 'Erledigt'); zaehlerHolen(); await feedbackZeigen(ziel); } else hinweis(fehlerText(r?.fehler), 'fehler');
  }));
  const speichern = h('button', { class: 'knopf zweit klein' }, 'Notiz speichern');
  speichern.addEventListener('click', aktion(speichern, async () => {
    const r = await admin('feedback_setzen', { id: f.id, notiz: notiz.value.trim() });
    hinweis(r?.ok ? 'Notiz gespeichert' : fehlerText(r?.fehler), r?.ok ? 'ok' : 'fehler');
  }));
  const antworten = f.konto ? h('button', { class: 'knopf zweit klein', onclick: () => gehe('meldungen', {
    konten: [{ id: f.konto, name: f.name }], titel: f.art === 'bug' ? 'Zu deiner Bug-Meldung' : 'Zu deinem Wunsch',
    text: '', zitat: f.text }) }, 'Antworten') : null;
  return h('article', { class: `karte feedback ${f.erledigt ? 'erledigt' : ''}` },
    h('div', { class: 'zeile zwischen' },
      h('div', { class: 'zeile' }, marke(f.art === 'bug' ? 'Bug' : 'Wunsch', f.art), h('strong', {}, f.konto ? h('a', { href: `#/spieler/${f.konto}` }, f.name) : '–'),
        h('span', { class: 'leise klein' }, `#${f.id} · ${datum(f.erstellt)} · Version ${f.version || '–'}`)),
      f.erledigt ? marke('erledigt', 'an') : null),
    h('p', { class: 'feedback-text' }, f.text),
    f.geraet ? h('details', { class: 'klein' }, h('summary', {}, 'Gerät'), h('code', {}, f.geraet)) : null,
    h('div', { class: 'zeile' }, notiz, speichern, antworten, erledigt));
}

export async function feedbackZeigen(ziel) {
  leeren(ziel, kopf('Feedback'), laedt());
  const liste = await admin('feedback', filter);
  const reiter = (feld, wert, text) => h('button', { class: `reiter${filter[feld] === wert ? ' aktiv' : ''}`, 'aria-pressed': String(filter[feld] === wert),
    onclick: () => { filter[feld] = wert; feedbackZeigen(ziel); } }, text);
  leeren(ziel,
    kopf('Feedback', h('button', { class: 'knopf zweit klein', onclick: () => feedbackZeigen(ziel) }, 'Neu laden')),
    h('div', { class: 'zeile filter' },
      h('div', { class: 'reiterleiste' }, reiter('status', 'offen', 'Offen'), reiter('status', 'erledigt', 'Erledigt'), reiter('status', 'alle', 'Alle')),
      h('div', { class: 'reiterleiste' }, reiter('art', '', 'Bug + Wunsch'), reiter('art', 'bug', 'Bugs'), reiter('art', 'wunsch', 'Wünsche'))),
    liste.length ? h('div', { class: 'stapel' }, ...liste.map((f) => karte(ziel, f))) : leer('Kein Feedback in dieser Auswahl.'));
}
