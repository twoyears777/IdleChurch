// ADMIN – Charaktere & Ministries (ab 1.0.0, Wunsch Lukas): alle Karten direkt aus den Inhalts-Dateien des Spiels (immer aktuell),
// dazu je Karte ein Notizfeld und oben eine allgemeine Notiz. Notizen liegen in Supabase (idlechurch_admin_notizen).
// Fähigkeit/Wirkung wie auf der Karte im Spiel (charakterZeilen), Gabe wie in werkzeuge/karten-liste.mjs.
import { adminNotizenLaden, adminNotizSpeichern } from '../server.js';
import { h, leeren, kopf, laedt, leer } from './dom.js';
import { fehlerText, kartenFiltern, NOTIZ_MAX } from '../logik.js';
import { ALLE_CHARAKTERE } from '../../../js/inhalte/mitarbeiter/index.js';
import { MINISTRIES } from '../../../js/inhalte/ministries/index.js';
import { REGELN } from '../../../js/inhalte/regeln.js';
import { TEXTE } from '../../../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft } from '../../../js/logik/speicher.js';
import { gabeFuer, gabeStaerke } from '../../../js/logik/pruefungen.js';
import { charakterZeilen } from '../../../js/ansicht/karten/kartendetail.js';

const SPEICHERN_NACH = 1000;
const ohneHtml = (s) => String(s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const seltenName = (s) => TEXTE.seltenheit?.[s || 'gewoehnlich'] || s || 'gewoehnlich';
const ministryName = (id) => MINISTRIES.find((m) => m.id === id)?.name || id || '';

// Kartenwerte als Text: nur diese eine Karte besitzen, damit keine anderen Charaktere mitwirken (wie in karten-liste.mjs)
const zustand = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
function wirkung(ma, level) {
  try {
    zustand.dauerhaft.mitarbeiter = { [ma.id]: { level, karten: 0 } };
    return charakterZeilen(ma, zustand).map(([n, w]) => `${ohneHtml(n)}: ${ohneHtml(w)}`).join(' · ');
  } catch { return ''; }
}
function gabe(id, level) {
  try { const g = gabeFuer(id); return g ? TEXTE.pruefungen.gabe(g, gabeStaerke(g, level)) : ''; } catch { return ''; }
}

export function karteiKarten() {
  const max = REGELN.mitarbeiterMaxLevel;
  return [
    ...MINISTRIES.map((m) => ({
      art: 'ministry', id: m.id, name: m.name, seltenheit: m.seltenheit || 'gewoehnlich',
      bild: `../assets/ministries/${m.id}/gebaeude.webp`,
      gehoertZu: '', faehigkeit: TEXTE.pruefungen?.gabeNamen?.[m.id] || '',
      beschreibung: [gabe(m.id, 1) && `Lv. 1: ${ohneHtml(gabe(m.id, 1))}`, m.start === false ? 'Startet erst mit der Karte' : '',
        ALLE_CHARAKTERE.filter((c) => c.ministry === m.id || c.stehtBei === m.id).map((c) => c.name).join(', ') && `Charaktere: ${ALLE_CHARAKTERE.filter((c) => c.ministry === m.id || c.stehtBei === m.id).map((c) => c.name).join(', ')}`].filter(Boolean).join(' · '),
    })),
    ...ALLE_CHARAKTERE.map((c) => ({
      art: 'charakter', id: c.id, name: c.name, seltenheit: c.seltenheit || 'gewoehnlich',
      bild: `../assets/mitarbeiter/${c.id}.webp`,
      gehoertZu: ministryName(c.ministry || c.stehtBei), faehigkeit: TEXTE.faehigkeiten?.[c.id] || '',
      beschreibung: [wirkung(c, 1) && `Lv. 1: ${wirkung(c, 1)}`, wirkung(c, max) && `Lv. ${max}: ${wirkung(c, max)}`, c.event ? `Event: ${c.event}` : ''].filter(Boolean).join(' · '),
    })),
  ];
}

// Ein Notizfeld: speichert beim Verlassen und ~1 s nach dem letzten Tippen, zeigt „gespeichert“ bzw. den Fehler
function notizFeld(art, schluessel, start, { beschriftung, zeilen = 2 } = {}) {
  let gespeichert = start;
  let timer = null;
  let laeuft = false;
  const status = h('span', { class: 'leise klein notiz-status', role: 'status' });
  const feld = h('textarea', { class: 'feld notiz', rows: zeilen, maxlength: NOTIZ_MAX, 'aria-label': beschriftung, placeholder: 'Notiz …' });
  feld.value = start;
  const sichern = async () => {
    clearTimeout(timer); timer = null;
    if (laeuft) { timer = setTimeout(sichern, 300); return; }
    const text = feld.value;
    if (text === gespeichert) return;
    laeuft = true; status.className = 'leise klein notiz-status'; status.textContent = 'speichert …';
    try {
      const r = await adminNotizSpeichern(art, schluessel, text);
      if (r?.ok) { gespeichert = text; status.textContent = 'gespeichert ✓'; status.classList.add('ok'); }
      else { status.textContent = 'Nicht gespeichert: ' + fehlerText(r?.fehler || 'unbekannt'); status.classList.add('fehler'); }
    } catch (e) {
      if (e.message !== 'sitzung') { status.textContent = 'Nicht gespeichert – Server nicht erreichbar. Bitte nochmal tippen oder das Feld verlassen.'; status.classList.add('fehler'); }
    } finally {
      laeuft = false;
      if (feld.value !== gespeichert && !status.classList.contains('fehler')) timer = setTimeout(sichern, 300);
    }
  };
  feld.addEventListener('input', () => { status.textContent = ''; status.className = 'leise klein notiz-status'; clearTimeout(timer); timer = setTimeout(sichern, SPEICHERN_NACH); });
  feld.addEventListener('blur', sichern);
  return h('div', { class: 'notiz-box' }, feld, status);
}

function karteZeile(k, notiz) {
  const bild = h('img', { class: 'kartei-bild', src: k.bild, alt: '', loading: 'lazy' });
  bild.addEventListener('error', () => { bild.hidden = true; });
  return h('article', { class: 'karte kartei-karte' },
    h('div', { class: 'kartei-kopf' }, bild,
      h('div', { class: 'kartei-titel' },
        h('h3', {}, k.name),
        h('div', { class: 'chips' }, h('span', { class: `marke ${k.art === 'ministry' ? 'tester' : ''}` }, k.art === 'ministry' ? 'Ministry' : 'Charakter'),
          h('span', { class: 'marke' }, seltenName(k.seltenheit)),
          k.gehoertZu ? h('span', { class: 'marke' }, 'bei ' + k.gehoertZu) : null))),
    k.faehigkeit ? h('p', { class: 'beschreibung' }, h('strong', {}, k.art === 'ministry' ? 'Gabe: ' : 'Fähigkeit: '), k.faehigkeit) : null,
    k.beschreibung ? h('p', { class: 'leise klein kartei-text' }, k.beschreibung) : null,
    notizFeld(k.art, k.id, notiz.get(`${k.art}:${k.id}`) || '', { beschriftung: `Notiz zu ${k.name}` }));
}

export async function karteiZeigen(ziel) {
  leeren(ziel, kopf('Charaktere & Ministries'), laedt());
  const r = await adminNotizenLaden();
  if (r?.fehler) { leeren(ziel, kopf('Charaktere & Ministries'), h('p', { class: 'fehlertext' }, fehlerText(r.fehler))); return; }
  const notiz = new Map((r?.notizen || []).map((n) => [`${n.art}:${n.schluessel}`, n.text]));
  const karten = karteiKarten();
  const filter = { suche: '', seltenheit: '', art: '' };
  const liste = h('div', { class: 'kartei-liste' });
  const zaehler = h('span', { class: 'leise klein' });
  const zeichnen = () => {
    const treffer = kartenFiltern(karten, filter);
    zaehler.textContent = `${treffer.length} von ${karten.length}`;
    leeren(liste, treffer.length ? treffer.map((k) => karteZeile(k, notiz)) : leer('Nichts gefunden.'));
  };
  const suche = h('input', { class: 'feld', type: 'search', placeholder: 'Suchen (Name, Fähigkeit …)', 'aria-label': 'Suchen', oninput: (e) => { filter.suche = e.target.value; zeichnen(); } });
  const selt = h('select', { class: 'feld', 'aria-label': 'Seltenheit', onchange: (e) => { filter.seltenheit = e.target.value; zeichnen(); } },
    h('option', { value: '' }, 'Alle Seltenheiten'), ...(REGELN.seltenheiten || []).map((s) => h('option', { value: s }, seltName(s))));
  const artWahl = h('select', { class: 'feld', 'aria-label': 'Art', onchange: (e) => { filter.art = e.target.value; zeichnen(); } },
    h('option', { value: '' }, 'Charaktere + Ministries'), h('option', { value: 'charakter' }, 'Nur Charaktere'), h('option', { value: 'ministry' }, 'Nur Ministries'));
  leeren(ziel, kopf('Charaktere & Ministries'),
    h('p', { class: 'leise klein' }, 'Alle Karten kommen direkt aus dem Spiel-Code (nach jedem Update aktuell). Notizen speichern sich beim Verlassen des Feldes bzw. kurz nach dem Tippen; sie sind nur im Admin-Panel sichtbar.'),
    h('div', { class: 'karte' }, h('h2', {}, 'Allgemeine Notizen'), notizFeld('allgemein', '', notiz.get('allgemein:') || '', { beschriftung: 'Allgemeine Notizen', zeilen: 4 })),
    h('div', { class: 'filter kartei-filter' }, suche, selt, artWahl, zaehler),
    liste);
  zeichnen();
}
function seltName(s) { return seltenName(s); }
