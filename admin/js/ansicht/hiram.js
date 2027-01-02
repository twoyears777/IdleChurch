// ADMIN – Hiram (ab 1.45.0): automatische Bugfixes. An/Aus (Notaus), Schlüssel, Wecker und was er getan hat.
// Regeln für Hiram: .claude/skills/hiram/SKILL.md, Server: werkzeuge/sql/supabase-1.45.0-hiram.sql
import { adminHiram } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, fehlerText } from '../logik.js';

const WAS = { geweckt: 'Geweckt', live: 'Hotfix live', zurueck: 'Hotfix zurückgenommen', antwort: 'Nachricht an Spieler', gefixt: 'Bug gefixt',
  lukas: 'Braucht dich', kein_bug: 'Kein Bug', nicht_nachstellbar: 'Nicht nachstellbar', ende: 'Fertig' };
const ERGEBNIS = { geweckt: 'Hiram ist geweckt', laeuft: 'Es läuft schon eine Sitzung', grenze: 'Heute schon 12-mal geweckt', kein_wecker: 'Der Wecker ist noch nicht eingerichtet' };

export async function hiramZeigen(ziel) {
  leeren(ziel, kopf('Hiram'), laedt());
  const s = await adminHiram('stand');
  if (!s || s.fehler) { leeren(ziel, kopf('Hiram'), leer(fehlerText(s?.fehler || 'netz'))); return; }
  const knopf = (text, klasse, fn) => { const k = h('button', { class: `knopf ${klasse}` }, text); k.addEventListener('click', aktion(k, fn)); return k; };
  const tun = async (name, daten, gut) => {
    const r = await adminHiram(name, daten);
    if (!r?.ok) { hinweis(fehlerText(r?.fehler), 'fehler'); return null; }
    if (gut) hinweis(gut);
    return r;
  };
  const neu = () => hiramZeigen(ziel);

  const schluesselFeld = h('div', {});
  const aufgabe = h('input', { class: 'feld', value: s.aufgabe, placeholder: 'trig_…', autocomplete: 'off', 'aria-label': 'Kennung der Aufgabe' });
  const token = h('input', { class: 'feld', type: 'password', placeholder: 'Token aus der Claude-Webseite', autocomplete: 'off', 'aria-label': 'Token' });
  const bereit = s.schluessel && s.wecker && s.aufgabe;

  leeren(ziel,
    kopf('Hiram', h('button', { class: 'knopf zweit klein', onclick: neu }, 'Neu laden')),
    h('section', { class: 'karte' },
      h('div', { class: 'zeile zwischen' }, h('h2', {}, 'Automatische Bugfixes'), marke(s.an ? 'An' : 'Aus', s.an ? 'an' : '')),
      h('p', {}, 'Meldet ein Spieler einen Bug, wird sofort eine Claude-Sitzung geweckt. Kleine Fehler in Ansicht, Design und Texten stellt Hiram selbst live, alles andere legt er dir hin.'),
      s.fehlstarts >= 3 ? h('p', { class: 'hinweis-box' }, 'Dreimal geweckt, aber Hiram hat sich nicht gemeldet. Der Wecker pausiert, bis du hier aus- und wieder anschaltest.') : null,
      h('p', { class: 'leise klein' }, s.laeuft ? (s.da ? `Arbeitet gerade, da seit ${datum(s.da)}` : 'Gerade geweckt, noch nicht da') : 'Gerade nichts zu tun',
        s.antwort && s.antwort !== 200 ? ` · Letztes Wecken: Fehler ${s.antwort}` : ''),
      h('div', { class: 'zeile' },
        s.an ? knopf('Ausschalten', 'gefahr', async () => { if (await tun('an', { an: false }, 'Hiram ist aus')) await neu(); })
          : knopf('Anschalten', '', async () => {
            if (!bereit) { hinweis('Erst Schlüssel und Wecker einrichten', 'fehler'); return; }
            if (await bestaetigen({ titel: 'Hiram anschalten?', text: 'Er darf dann kleine Bugfixes ohne dich live stellen, höchstens 3 in 24 Stunden.', knopf: 'Anschalten' })
              && await tun('an', { an: true }, 'Hiram ist an')) await neu();
          }),
        knopf('Probelauf', 'zweit', async () => { const r = await tun('probe'); if (r) { hinweis(ERGEBNIS[r.ergebnis] || r.ergebnis, r.ergebnis === 'geweckt' ? 'ok' : 'fehler'); await neu(); } }))),
    h('section', { class: 'karte' },
      h('h2', {}, 'Einrichten'),
      h('h3', {}, '1. Hirams Schlüssel ', marke(s.schluessel ? 'Fertig' : 'Fehlt', s.schluessel ? 'an' : '')),
      h('p', { class: 'leise klein' }, 'Kommt bei Claude in die Umgebung „IdleChurch“ unter „Network secrets“. Er wird nur einmal gezeigt. Ein neuer Schlüssel macht den alten ungültig.'),
      knopf(s.schluessel ? 'Neuen Schlüssel erzeugen' : 'Schlüssel erzeugen', 'zweit klein', async () => {
        if (s.schluessel && !await bestaetigen({ titel: 'Neuen Schlüssel?', text: 'Der alte geht dann sofort nicht mehr.', knopf: 'Erzeugen' })) return;
        const r = await tun('schluessel');
        if (!r) return;
        const feld = h('input', { class: 'feld', readonly: true, value: r.neu, 'aria-label': 'Neuer Schlüssel', onfocus: (e) => e.target.select() });
        leeren(schluesselFeld, h('p', {}, 'Host: atdfiktajxmhjqrhwgbb.supabase.co'), h('p', {}, 'Header: x-hiram-key'), feld);
      }),
      schluesselFeld,
      h('h3', {}, '2. Wecker ', marke(s.wecker ? 'Fertig' : 'Fehlt', s.wecker ? 'an' : '')),
      h('p', { class: 'leise klein' }, 'Kennung und Token der geplanten Aufgabe „Hiram“. Das Token liegt danach im Tresor auf dem Server und wird nie wieder gezeigt.'),
      h('div', { class: 'zeile' }, aufgabe, token, knopf('Speichern', 'zweit klein', async () => {
        if (await tun('wecker', { aufgabe: aufgabe.value.trim(), token: token.value.trim() }, 'Wecker gespeichert')) await neu();
      }))),
    h('section', { class: 'karte' }, h('h2', {}, 'Was Hiram gemacht hat'),
      s.log.length ? h('div', { class: 'stapel' }, ...s.log.map((z) => h('div', {},
        h('div', { class: 'zeile' }, marke(WAS[z.aktion] || z.aktion, z.aktion === 'live' || z.aktion === 'gefixt' ? 'an' : ''), h('span', { class: 'leise klein' }, datum(z.zeit))),
        z.text ? h('p', { class: 'feedback-text' }, z.text) : null))) : leer('Noch nichts.')));
}
