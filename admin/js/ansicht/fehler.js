// ADMIN – Fehler & Abstürze (ab 1.17.0, Performance-/Stabilitäts-Update): anonyme Meldungen aus js/system/absturz.js
// (RPC idlechurch_admin_fehler, werkzeuge/sql/supabase-1.17.0-fehler.sql). Gleiche Meldungen werden zusammengefasst.
import { adminFehler } from '../server.js';
import { h, leeren, kopf, laedt, leer, marke } from './dom.js';
import { datum } from '../logik.js';

const OHNE_FOKUS = 'ohne Fokus'; // ab 1.20.0: Marke aus js/logik/absturz.js – App hatte zuletzt keinen Fokus mehr
const weg = (e) => e.art === 'absturz' && String(e.meldung || '').startsWith(OHNE_FOKUS);
const ARTEN = { absturz: ['Absturz', 'bug'], fehler: ['Fehler', 'tester'], haenger: ['Hänger', ''] };
let tage = 7;

// gleiche Meldungen (Art + Text + erste Stapel-Zeile) zusammenfassen, häufigste zuerst
function gruppieren(liste) {
  const gruppen = new Map();
  for (const e of liste) {
    const s = `${e.art}|${e.meldung}|${(e.stapel || '').split('\n')[1] || e.quelle}`;
    const g = gruppen.get(s) || { ...e, summe: 0, versionen: new Set(), ansichten: new Set(), beispiele: [] };
    g.summe += e.anzahl || 1;
    g.versionen.add(e.version);
    if (e.ansicht) g.ansichten.add(e.ansicht);
    if (g.beispiele.length < 5) g.beispiele.push(e);
    if (e.zeit > g.zeit) g.zeit = e.zeit;
    gruppen.set(s, g);
  }
  return [...gruppen.values()].sort((a, b) => b.summe - a.summe);
}

export async function fehlerZeigen(ziel) {
  leeren(ziel, kopf('Fehler & Abstürze'), laedt());
  const r = await adminFehler(tage);
  const liste = r?.liste || [];
  const wahl = h('select', { class: 'feld', 'aria-label': 'Zeitraum', onchange: (e) => { tage = Number(e.target.value); fehlerZeigen(ziel); } },
    ...[1, 7, 30].map((t) => h('option', { value: t, selected: t === tage }, t === 1 ? 'letzter Tag' : `letzte ${t} Tage`)));
  const summe = (art) => (r?.versionen || []).filter((v) => v.art === art).reduce((s, v) => s + v.anzahl, 0);
  leeren(ziel, kopf('Fehler & Abstürze', wahl, h('button', { class: 'knopf zweit klein', onclick: () => fehlerZeigen(ziel) }, 'Neu laden')),
    h('p', { class: 'leise klein' }, 'Anonym aus dem Spiel (nur mit Nutzungsdaten an). Absturz = App wurde hart beendet, während sie offen war (iOS: Speicher voll / Whitescreen), gemeldet beim nächsten Start. Hänger = Spiel stand ≥ 8 s still. „evtl. weggewischt“ = die App hatte zuletzt keinen Fokus mehr (App-Umschalter), wurde also vielleicht nur geschlossen. Einträge werden nach 30 Tagen gelöscht.'),
    h('p', {}, ...Object.entries(ARTEN).map(([art, [name, farbe]]) => marke(`${name}: ${summe(art)}`, farbe)), ' ',
      liste.some(weg) ? marke(`davon evtl. weggewischt: ${liste.filter(weg).reduce((n, e) => n + (e.anzahl || 1), 0)}`, '') : null),
    (r?.versionen || []).length ? h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Version'), ...Object.values(ARTEN).map(([n]) => h('th', {}, n)))),
      h('tbody', {}, ...[...new Set(r.versionen.map((v) => v.version))].map((ver) => h('tr', {}, h('td', {}, ver),
        ...Object.keys(ARTEN).map((art) => h('td', {}, String(r.versionen.find((v) => v.version === ver && v.art === art)?.anzahl || '–'))))))) : null,
    liste.length ? h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Anzahl'), h('th', {}, 'Art'), h('th', {}, 'Meldung'), h('th', {}, 'Versionen'), h('th', {}, 'Wo'), h('th', {}, 'Zuletzt'), h('th', {}, 'Details'))),
      h('tbody', {}, ...gruppieren(liste).map((g) => h('tr', {},
        h('td', {}, String(g.summe)), h('td', {}, marke(ARTEN[g.art]?.[0] || g.art, ARTEN[g.art]?.[1] || '')),
        h('td', { class: 'klein' }, g.meldung || '–', weg(g) ? h('div', {}, marke('evtl. weggewischt', '')) : null), h('td', { class: 'klein' }, [...g.versionen].join(', ')),
        h('td', { class: 'klein' }, [...g.ansichten].join(', ') || '–'), h('td', { class: 'leise klein' }, datum(g.zeit)),
        h('td', { class: 'klein' }, h('details', {}, h('summary', {}, 'ansehen'), ...g.beispiele.map((e) => h('div', { class: 'umbrechen' },
          h('p', { class: 'leise' }, `${datum(e.zeit)} · ${e.version} · nach ${e.laufzeit_sek} s · ${e.geraet}`),
          e.verlauf ? h('p', {}, 'Zuletzt: ', e.verlauf) : null,
          e.stapel || e.quelle ? h('code', { class: 'umbrechen' }, e.stapel || e.quelle) : null)))))))) : leer('Keine Meldungen in diesem Zeitraum.'));
}
