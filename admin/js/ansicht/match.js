// ADMIN – DESERT (ab 1.28.0, Wunsch Lukas 28.12.2026): wer mit wem gespielt hat, gegen Bots oder mit Freunden.
// Daten: RPC idlechurch_admin_match (werkzeuge/sql/supabase-1.28.0-match-daten.sql), Auswertung: ../match.js. Erfasst wird, solange der Schalter 'matchdaten' an ist.
import { adminMatch } from '../server.js';
import { h, leeren, kopf, laedt, leer, marke, gekuerzt } from './dom.js';
import { datum, zahl } from '../logik.js';
import { matchAuswerten, matchDauer, anteil } from '../match.js';

const FIGUR = { mose: 'Mose', paulus: 'Paulus', jakob: 'Jakob', isaak: 'Isaak' };
const STAND = { laeuft: ['läuft', 'tester'], abgebrochen: ['abgebrochen', 'aus'] };
let tage = 7;

const kachel = (titel, wert, zusatz = '') => h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert' }, wert), h('span', { class: 'kachel-titel' }, titel), zusatz ? h('span', { class: 'kachel-titel' }, zusatz) : null);
const person = (p) => (p.konto_id ? h('a', { href: '#/spieler/' + encodeURIComponent(p.konto_id) }, p.name) : p.name);
const tabelle = (spalten, zeilen) => h('table', { class: 'tabelle' }, h('thead', {}, h('tr', {}, ...spalten.map((s) => h('th', {}, s)))), h('tbody', {}, ...zeilen.map((z) => h('tr', {}, ...z.map((f) => (f?.tagName === 'TD' ? f : h('td', {}, f)))))));
const karte = (titel, inhalt) => h('div', { class: 'karte' }, h('h2', {}, titel), h('div', { class: 'scrollen' }, inhalt));

const rundenZeile = (r) => [
  h('td', { class: 'leise klein' }, datum(r.zeit)),
  h('td', {}, marke(r.freunde ? 'mit Freunden' : 'gegen Bots', r.freunde ? 'an' : '')),
  h('td', {}, ...r.menschen.flatMap((p, i) => [i ? ', ' : null, person(p), h('span', { class: 'leise klein' }, ` ${FIGUR[p.figur] || p.figur}${p.platz ? `, ${p.platz}.` : ''}`)]),
    r.bots ? h('span', { class: 'leise klein' }, ` + ${r.bots} ${r.bots === 1 ? 'Bot' : 'Bots'}`) : null),
  r.stand === 'fertig' ? matchDauer(r.sek) : marke(...STAND[r.stand]),
];

export async function matchZeigen(ziel) {
  leeren(ziel, kopf('DESERT'), laedt());
  const antwort = await adminMatch(tage), a = matchAuswerten(antwort?.runden), s = a.summe;
  const wahl = h('select', { class: 'feld', 'aria-label': 'Zeitraum', onchange: (e) => { tage = Number(e.target.value); matchZeigen(ziel); } },
    ...[1, 7, 30, 90].map((t) => h('option', { value: t, selected: t === tage }, t === 1 ? 'heute' : `letzte ${t} Tage`)));
  leeren(ziel, kopf('DESERT', wahl, h('button', { class: 'knopf zweit klein', onclick: () => matchZeigen(ziel) }, 'Neu laden')),
    h('p', { class: 'leise klein' }, 'Jede Runde, bei der jemand mit Konto dabei war, auch gegen Bots. „Mit Freunden“ = mindestens zwei Menschen. Erfasst wird, solange der Schalter „matchdaten“ an ist, gelöscht nach 90 Tagen.'),
    antwort?.gesamt > a.liste.length && a.liste.length >= 1000 ? h('p', { class: 'leise klein' }, `Gezeigt werden die neuesten 1000 von ${zahl(antwort.gesamt)} Runden.`) : null,
    ...(!s.runden ? [leer('Keine Runden in diesem Zeitraum.')] : [
      h('div', { class: 'kacheln' }, kachel('Runden', zahl(s.runden)), kachel('Spieler', zahl(s.spieler), s.gaeste ? `davon ${s.gaeste} ${s.gaeste === 1 ? 'Gast' : 'Gäste'}` : ''),
        kachel('mit Freunden', zahl(s.freunde), anteil(s.freunde, s.runden)), kachel('gegen Bots', zahl(s.bots), anteil(s.bots, s.runden)),
        kachel('Dauer im Schnitt', matchDauer(s.dauer)), kachel('abgebrochen', zahl(s.abgebrochen), anteil(s.abgebrochen, s.runden))),
      karte('Letzte Runden', gekuerzt(tabelle(['Wann', 'Art', 'Wer', 'Dauer'], a.liste.map(rundenZeile)), 15)),
      karte('Wer spielt mit wem', a.paare.length ? gekuerzt(tabelle(['Zusammen', 'Runden', 'Zuletzt'], a.paare.map((p) => [p.namen.join(' + '), zahl(p.runden), datum(p.zuletzt)]))) : leer('Noch keine Runde mit zwei Menschen.')),
      karte('Spieler', gekuerzt(tabelle(['Name', 'Runden', 'mit Freunden', 'gegen Bots', 'Siege', 'Zuletzt'], a.spieler.map((p) => [person(p), zahl(p.runden), zahl(p.freunde), zahl(p.bots), zahl(p.siege), datum(p.zuletzt)])))),
      karte('Figuren', tabelle(['Figur', 'gewählt', 'gewonnen', 'Siegquote'], a.figuren.map((f) => [FIGUR[f.id] || f.id, zahl(f.gewaehlt), zahl(f.gewonnen), anteil(f.gewonnen, f.gewaehlt)]))),
    ]));
}
