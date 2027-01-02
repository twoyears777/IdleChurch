// ADMIN – Protokoll: jede Änderung aus dem Panel (Tabelle idlechurch_admin_log), neueste zuerst.
import { admin } from '../server.js';
import { h, leeren, kopf, laedt, leer } from './dom.js';
import { datum } from '../logik.js';

const NAMEN = {
  anmelden: 'Angemeldet', schalter_setzen: 'Schalter gesetzt', schalter_anlegen: 'Schalter angelegt', schalter_text: 'Schalter-Text',
  schalter_planen: 'Schalter geplant', schalter_plan_loeschen: 'Schalter-Plan gelöscht', schalter_plan_ausgefuehrt: 'Geplanter Schalter an', schalter_automatik: 'Event-Schalter automatisch',
  feedback_setzen: 'Feedback', meldung_senden: 'Meldung verschickt', meldung_loeschen: 'Meldung zurückgezogen', tester_setzen: 'Tester',
  rangliste_setzen: 'Rangliste', abzeichen_setzen: 'Abzeichen', sperre_loesen: 'Sperre gelöst', event_sterne_loeschen: 'Event-Sterne gelöscht',
  sicherung_zurueckholen: 'Sicherung zurückgeholt', spielstand_setzen: 'Spielstand geändert', konto_loeschen: 'Konto gelöscht', event_zeiten: 'Event-Zeiten',
  spezial_rolle_setzen: 'Spezial-Tester', spezial_freigabe_setzen: 'Spezial-Freigabe', // ab 0.87.0
  spielidee_setzen: 'Spielidee', spielidee_live: 'Spielidee live (500 Segen)', // ab 1.43.0
  notiz_speichern: 'Notiz gespeichert', // ab 1.0.0
};

export async function protokollZeigen(ziel) {
  leeren(ziel, kopf('Protokoll'), laedt());
  const liste = await admin('log');
  leeren(ziel, kopf('Protokoll', h('button', { class: 'knopf zweit klein', onclick: () => protokollZeigen(ziel) }, 'Neu laden')),
    h('p', { class: 'leise klein' }, 'Alle Änderungen aus dem Admin-Panel (letzte 300). Der Balancing-Chat kann hier z. B. geänderte Event-Zeiten nachlesen.'),
    liste.length ? h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Zeit'), h('th', {}, 'Wer'), h('th', {}, 'Aktion'), h('th', {}, 'Ziel'), h('th', {}, 'Details'))),
      h('tbody', {}, ...liste.map((l) => {
        const daten = { ...l.daten }; delete daten.konto;
        const text = Object.keys(daten).length ? JSON.stringify(daten) : '';
        return h('tr', {}, h('td', { class: 'leise klein' }, datum(l.zeit)), h('td', {}, l.admin || '–'), h('td', {}, NAMEN[l.aktion] || l.aktion),
          h('td', {}, l.ziel), h('td', { class: 'klein' }, text ? h('details', {}, h('summary', {}, 'ansehen'), h('code', { class: 'umbrechen' }, text)) : ''));
      }))) : leer('Noch keine Einträge.'));
}
