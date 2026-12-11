// ADMIN – Schalter (Tabelle idlechurch_schalter, ab 0.79.0). Oben: neue Schalter aus Updates („nur Tester“, noch nie für alle frei)
// → Lukas gibt sie hier frei (Wunsch Lukas 10.12.2026). Jeder Schalter zeigt, was er macht.
import { admin, adminSpezial, adminUpdateMeldung, adminSchalterPlan } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, seit, STUFEN, fehlerText, freigabeMeldung, meldungPruefen, nacheinanderFreigeben, freigabenJeSchalter,
  planPruefen, planZeit, zuEingabe, vonEingabe } from '../logik.js';
import { zaehlerHolen, gehe } from '../haupt.js';
import { updateVorschau } from './meldungen.js';

// ab 0.83.0 (Wunsch Lukas 10.12.2026): Beim ersten Freigeben für alle (s.neu) kann Lukas gleich eine Meldung an alle Konten
// mitschicken (Tabelle idlechurch_meldungen). Beide Felder leer = keine Meldung. Später aus/an schickt nichts erneut.
function meldungFelder(vorher = null) {
  const titel = h('input', { class: 'feld', maxlength: 80, placeholder: 'Titel, z. B. Neu im Spiel', 'aria-label': 'Titel der Meldung' });
  const text = h('textarea', { class: 'feld', rows: 4, maxlength: 600, placeholder: 'Was ist neu? Zeilen mit „-“ werden zur Liste, z. B.\n- Neuer Event-Kalender\n- Schönere Meldungen', 'aria-label': 'Text der Meldung' });
  const bild = h('div', { class: 'vorschau-box', hidden: true });
  const zeichnen = () => {
    const m = freigabeMeldung(titel.value, text.value);
    bild.hidden = !m;
    leeren(bild, m ? updateVorschau(m) : null);
  };
  titel.addEventListener('input', zeichnen);
  text.addEventListener('input', zeichnen);
  if (vorher?.titel) { titel.value = vorher.titel; text.value = vorher.text || ''; zeichnen(); }
  const box = h('fieldset', { class: 'gruppe freigabe-meldung' }, h('legend', {}, 'Meldung an die Spieler (freiwillig)'),
    h('p', { class: 'leise klein' }, 'Geht an alle Konten, sobald freigegeben ist, im großen Update-Fenster. Leer lassen = keine Meldung.'),
    titel, text, bild);
  return { box, wert: () => freigabeMeldung(titel.value, text.value) };
}

// Meldung erst nach dem Freischalten senden. Klappt es nicht, steht der Text auf der Meldungen-Seite bereit (nichts geht verloren).
async function meldungSenden(m) {
  let r = null;
  try { r = await adminUpdateMeldung({ titel: m.titel, text: m.text }); } catch (e) { if (e.message === 'sitzung') throw e; } // ab 0.92.0: großes Update-Fenster
  if (r?.ok) { hinweis(`Meldung verschickt an ${r.verschickt} Konto/Konten`); return true; }
  hinweis(`Schalter ist an, aber die Meldung ging nicht raus${r?.fehler ? ` (${fehlerText(r.fehler)})` : ''}. Der Text steht hier bereit – bitte nochmal verschicken.`, 'fehler');
  gehe('meldungen', { an: 'alle', titel: m.titel, text: m.text, update: true });
  return false;
}

async function setzen(ziel, s, stufe) {
  const text = stufe === 'an' ? 'für alle an' : stufe === 'tester' ? 'nur für Tester an' : 'für alle aus';
  const felder = stufe === 'an' && s.neu ? meldungFelder() : null;
  if (!await bestaetigen({ titel: `„${s.name}“ ${text}?`, text: [s.beschreibung || s.notiz || '', 'Wirkt im Spiel spätestens nach 1 Minute.'],
    knopf: stufe === 'aus' ? 'Ausschalten' : 'Ja', gefahr: stufe === 'aus', zusatz: felder?.box,
    pruefen: felder ? () => { const m = felder.wert(); return m ? meldungPruefen(m) : ''; } : null })) return;
  const r = await admin('schalter_setzen', { name: s.name, stufe });
  if (!r?.ok) { hinweis(fehlerText(r?.fehler), 'fehler'); return; }
  hinweis(`„${s.name}“: ${text}`);
  zaehlerHolen();
  const m = felder?.wert();
  if (m && !await meldungSenden(m)) return; // Meldungen-Seite ist offen
  await schalterZeigen(ziel);
}

// ab 0.85.0 (Wunsch Lukas 10.12.2026): mehrere neue Schalter markieren und zusammen freigeben, mit höchstens einer Meldung.
// Erst alle Schalter nacheinander, dann die Meldung. Klappt einer nicht: Schluss, keine Meldung, Lukas sieht den Stand.
const markiert = new Set(); // Namen der markierten neuen Schalter (bleibt beim Neuzeichnen der Seite erhalten)
const titelVon = (s) => s.notiz || s.name;

async function mehrereFreigeben(ziel, liste) {
  const felder = meldungFelder();
  const zusatz = h('div', {}, h('ul', { class: 'freigabe-liste' }, ...liste.map((s) => h('li', {}, h('strong', {}, titelVon(s)), ' ', h('code', { class: 'leise klein' }, s.name)))), felder.box);
  if (!await bestaetigen({ titel: `${liste.length} Schalter für alle an?`, text: 'Wirkt im Spiel spätestens nach 1 Minute.', knopf: 'Ja, alle freigeben', zusatz,
    pruefen: () => { const m = felder.wert(); return m ? meldungPruefen(m) : ''; } })) return;
  const m = felder.wert();
  const e = await nacheinanderFreigeben(liste, (s) => admin('schalter_setzen', { name: s.name, stufe: 'an' }));
  e.an.forEach((n) => markiert.delete(n));
  zaehlerHolen();
  if (!e.fehler) {
    hinweis(`${e.an.length} Schalter für alle an`);
    if (m && !await meldungSenden(m)) return; // Meldungen-Seite ist offen
    return schalterZeigen(ziel);
  }
  const grund = e.fehler.grund === 'netz' ? 'Server nicht erreichbar' : fehlerText(e.fehler.grund);
  const zurMeldung = await bestaetigen({ titel: 'Nicht alle Schalter freigegeben', knopf: m ? 'Text zur Meldungen-Seite mitnehmen' : 'OK', text: [
    e.an.length ? `Jetzt für alle an: ${e.an.join(', ')}` : 'Kein Schalter wurde umgestellt.',
    `Nicht geklappt: ${e.fehler.name} (${grund})`,
    e.offen.length ? `Nicht mehr versucht: ${e.offen.join(', ')}` : null,
    m ? 'Die Meldung wurde nicht verschickt.' : null].filter(Boolean) });
  if (m && zurMeldung) return gehe('meldungen', { an: 'alle', titel: m.titel, text: m.text, update: true });
  return schalterZeigen(ziel);
}

// Leiste über den neuen Karten: „Alle markieren“ + „Ausgewählte freigeben (n)“. Liefert auch die Funktion zum Nachziehen.
function sammelLeiste(ziel, neu) {
  const alle = h('input', { type: 'checkbox', 'aria-label': 'Alle markieren' });
  const knopf = h('button', { class: 'knopf' });
  const frisch = () => {
    const n = neu.filter((s) => markiert.has(s.name)).length;
    alle.checked = n === neu.length;
    alle.indeterminate = n > 0 && n < neu.length;
    knopf.textContent = `Ausgewählte freigeben (${n})`;
    knopf.disabled = n === 0;
  };
  knopf.addEventListener('click', aktion(knopf, async () => { try { await mehrereFreigeben(ziel, neu.filter((s) => markiert.has(s.name))); } finally { if (knopf.isConnected) frisch(); } }));
  frisch();
  return { leiste: h('div', { class: 'zeile sammel-leiste' }, h('label', { class: 'radio' }, alle, 'Alle markieren'), knopf), alle, frisch };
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

// ab 0.87.0: welche Spezial-Tester für diesen Schalter freigegeben sind (Namen; ändern auf der Seite des Spielers)
let spezialJe = new Map();
function spezialZeile(s) {
  const namen = spezialJe.get(s.name);
  return namen?.length ? h('p', { class: 'leise klein' }, marke('Spezial', 'spezial'), ` ${namen.join(', ')}`) : null;
}

// ab 0.95.0 (Wunsch Lukas 11.12.2026): Schalter planen – „für alle an um … Uhr“ (nur an, Lukas a1). Beim ersten Freigeben
// kann eine Meldung mitgeplant werden, die zur gleichen Uhrzeit rausgeht (Lukas b2). Umgesetzt wird auf dem Server
// (werkzeuge/sql/supabase-0.95.0-schalter-planen.sql), spätestens ca. 1 Minute nach der Uhrzeit.
let plaene = new Map(); // name → { um, titel, text }

// Vorschlag für die Uhrzeit: bestehender Plan, sonst heute 18:00 (Event-Starts), wenn schon vorbei morgen 18:00
function planVorschlag(p, jetzt = Date.now()) {
  if (p?.um) return zuEingabe(p.um);
  const heute = zuEingabe(new Date(jetzt).toISOString()).slice(0, 10);
  const um = `${heute}T18:00`;
  if (Date.parse(vonEingabe(um)) > jetzt) return um;
  return zuEingabe(new Date(Date.parse(vonEingabe(um)) + 86400000).toISOString());
}

async function planen(ziel, s) {
  const alt = plaene.get(s.name);
  const zeit = h('input', { type: 'datetime-local', class: 'feld', value: planVorschlag(alt), 'aria-label': 'Datum und Uhrzeit' });
  const felder = s.freigegeben ? null : meldungFelder(alt);
  const zusatz = h('div', {}, h('label', {}, 'Für alle an am (deutsche Zeit)', zeit),
    felder ? h('p', { class: 'leise klein' }, 'Die Meldung geht zur gleichen Uhrzeit an alle Konten raus.') : null, felder?.box);
  if (!await bestaetigen({ titel: `„${s.notiz || s.name}“ planen`, text: [s.beschreibung || '', 'Der Schalter geht zur Uhrzeit für alle an (spätestens ca. 1 Minute danach).'],
    knopf: alt ? 'Plan ändern' : 'Planen', zusatz,
    pruefen: () => { const p = planPruefen(zeit.value); if (p.fehler) return p.fehler; const m = felder?.wert(); return m ? meldungPruefen(m) : ''; } })) return;
  const m = felder?.wert();
  const r = await adminSchalterPlan('planen', { name: s.name, um: planPruefen(zeit.value).um, titel: m?.titel || '', text: m?.text || '' });
  if (!r?.ok) { hinweis(fehlerText(r?.fehler), 'fehler'); return; }
  hinweis(`„${s.name}“: für alle an am ${planZeit(planPruefen(zeit.value).um)}${m ? ' – mit Meldung' : ''}`);
  await schalterZeigen(ziel);
}

async function planLoeschen(ziel, s) {
  if (!await bestaetigen({ titel: `Plan für „${s.notiz || s.name}“ löschen?`, text: `Geplant war: für alle an am ${planZeit(plaene.get(s.name)?.um)}.`, knopf: 'Plan löschen', gefahr: true })) return;
  const r = await adminSchalterPlan('loeschen', { name: s.name });
  if (!r?.ok) { hinweis(fehlerText(r?.fehler), 'fehler'); return; }
  hinweis('Plan gelöscht');
  await schalterZeigen(ziel);
}

function planZeile(ziel, s) {
  if (s.name === 'admin') return null;
  const p = plaene.get(s.name);
  if (!p && s.stufe === 'an') return null;
  const knopf = h('button', { class: 'knopf-link klein' }, p ? 'Ändern' : 'Planen …');
  knopf.addEventListener('click', aktion(knopf, () => planen(ziel, s)));
  if (!p) return h('div', { class: 'plan-zeile' }, knopf);
  const weg = h('button', { class: 'knopf-link klein' }, 'Plan löschen');
  weg.addEventListener('click', aktion(weg, () => planLoeschen(ziel, s)));
  return h('div', { class: 'plan-zeile' }, marke(`⏰ An für alle: ${planZeit(p.um)}`, 'plan'), p.titel ? marke('mit Meldung') : null, knopf, weg);
}

function neuKarte(ziel, s, haken = null) {
  const frei = h('button', { class: 'knopf' }, 'Für alle freigeben');
  frei.addEventListener('click', aktion(frei, () => setzen(ziel, s, 'an')));
  const aus = h('button', { class: 'knopf zweit' }, 'Ausschalten');
  aus.addEventListener('click', aktion(aus, () => setzen(ziel, s, 'aus')));
  return h('article', { class: 'karte neu-schalter' },
    haken ? h('label', { class: 'radio klein' }, haken, 'Markieren') : null,
    h('div', { class: 'zeile zwischen' }, h('h3', {}, s.notiz || s.name), marke('Neu – nur Tester', 'tester')),
    h('code', { class: 'leise' }, s.name),
    spezialZeile(s),
    beschreibungFeld(ziel, s),
    h('p', { class: 'leise klein' }, `Seit ${datum(s.geaendert)} für Tester an. Prüf es auf deinem Konto, dann freigeben.`),
    planZeile(ziel, s),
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
  // Pläne zuerst: der Server setzt dabei fällige Pläne um, die Liste danach zeigt also schon den neuen Stand
  const p = await adminSchalterPlan('liste').catch((e) => { if (e.message === 'sitzung') throw e; return []; });
  plaene = new Map((Array.isArray(p) ? p : []).map((x) => [x.name, x]));
  const [liste, spezial] = await Promise.all([admin('schalter'), adminSpezial('liste').catch((e) => { if (e.message === 'sitzung') throw e; return []; })]);
  spezialJe = freigabenJeSchalter(spezial);
  const neu = liste.filter((s) => s.neu);
  const rest = liste.filter((s) => !s.neu);
  [...markiert].forEach((n) => { if (!neu.some((s) => s.name === n)) markiert.delete(n); }); // inzwischen freigegeben/gelöscht
  const sammel = neu.length > 1 ? sammelLeiste(ziel, neu) : null; // bei nur einem neuen Schalter reicht „Für alle freigeben“
  const haken = new Map(neu.map((s) => {
    const k = h('input', { type: 'checkbox', checked: markiert.has(s.name), 'aria-label': `${titelVon(s)} markieren` });
    k.addEventListener('change', () => { if (k.checked) markiert.add(s.name); else markiert.delete(s.name); sammel.frisch(); });
    return [s.name, k];
  }));
  if (sammel) sammel.alle.addEventListener('change', () => {
    neu.forEach((s) => { if (sammel.alle.checked) markiert.add(s.name); else markiert.delete(s.name); haken.get(s.name).checked = sammel.alle.checked; });
    sammel.frisch();
  });
  leeren(ziel,
    kopf('Schalter', h('button', { class: 'knopf zweit klein', onclick: () => schalterZeigen(ziel) }, 'Neu laden')),
    h('p', { class: 'leise' }, 'An = alle Spieler · Nur Tester = Konten in der Tester-Liste + Spezial-Tester mit Freigabe für diesen Schalter (beim Spieler einstellen) · Aus = niemand. Wirkt ohne Update, spätestens nach 1 Minute.'),
    plaene.size ? h('p', { class: 'leise' }, `Geplant: ${[...plaene.values()].map((x) => `${x.name} (${planZeit(x.um)})`).join(' · ')}`) : null,
    h('h2', {}, `Neu aus Updates (${neu.length})`),
    sammel?.leiste,
    neu.length ? h('div', { class: 'raster zwei' }, ...neu.map((s) => neuKarte(ziel, s, sammel ? haken.get(s.name) : null))) : leer('Keine neuen Schalter – alles freigegeben.'),
    h('h2', {}, 'Alle Schalter'),
    h('table', { class: 'tabelle schalter-tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Schalter'), h('th', {}, 'Was er macht'), h('th', {}, 'Stufe'), h('th', {}, 'Geändert'))),
      h('tbody', {}, ...rest.map((s) => h('tr', { class: `stufe-zeile-${s.stufe}` },
        h('td', {}, h('strong', {}, s.notiz || s.name), h('br'), h('code', { class: 'leise klein' }, s.name), spezialZeile(s)),
        h('td', {}, beschreibungFeld(ziel, s)),
        h('td', {}, stufenWahl(ziel, s), planZeile(ziel, s)),
        h('td', { class: 'leise klein', title: datum(s.geaendert) }, seit(s.geaendert)))))),
    anlegenForm(ziel));
}
