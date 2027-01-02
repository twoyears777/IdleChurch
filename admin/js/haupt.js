// ADMIN – Start: Login oder Gerüst (Navigation links), Seiten über die Adresse (#/schalter, #/spieler/<id> …).
import { angemeldet, anmelden, abmelden, adminName, ablaufMelden, admin, adminSpielideen } from './server.js';
import { h, leeren, hinweis } from './ansicht/dom.js';
import { fehlerText } from './logik.js';
import { dashboardZeigen } from './ansicht/dashboard.js';
import { schalterZeigen } from './ansicht/schalter.js';
import { feedbackZeigen } from './ansicht/feedback.js';
import { spielideenZeigen } from './ansicht/spielideen.js'; // ab 1.43.0
import { hiramZeigen } from './ansicht/hiram.js'; // ab 1.45.0
import { meldungenZeigen } from './ansicht/meldungen.js';
import { spielerZeigen, spielerDetailZeigen } from './ansicht/spieler.js';
import { eventsZeigen } from './ansicht/events.js';
import { kalenderZeigen } from './ansicht/kalender.js'; // ab 0.92.0
import { karteiZeigen } from './ansicht/kartei.js'; // ab 1.0.0
import { protokollZeigen } from './ansicht/protokoll.js';
import { matchZeigen } from './ansicht/match.js';
import { fehlerZeigen } from './ansicht/fehler.js'; // ab 1.17.0

const SEITEN = [
  { id: 'dashboard', text: 'Übersicht', zeigen: dashboardZeigen },
  { id: 'schalter', text: 'Schalter', zeigen: schalterZeigen, zahl: 'schalter_neu' },
  { id: 'feedback', text: 'Feedback', zeigen: feedbackZeigen, zahl: 'feedback_offen' },
  { id: 'spielideen', text: 'Spielideen', zeigen: spielideenZeigen, zahl: 'spielideen_offen' }, // ab 1.43.0
  { id: 'hiram', text: 'Hiram', zeigen: hiramZeigen }, // ab 1.45.0
  { id: 'meldungen', text: 'Meldungen & Geschenke', zeigen: meldungenZeigen },
  { id: 'spieler', text: 'Spieler', zeigen: spielerZeigen },
  { id: 'kalender', text: 'Event-Kalender', zeigen: kalenderZeigen },
  { id: 'events', text: 'Events & Tester', zeigen: eventsZeigen },
  { id: 'kartei', text: 'Charaktere & Ministries', zeigen: karteiZeigen }, // ab 1.0.0
  { id: 'match', text: 'DESERT', zeigen: matchZeigen }, // ab 1.28.0
  { id: 'fehler', text: 'Fehler & Abstürze', zeigen: fehlerZeigen }, // ab 1.17.0
  { id: 'protokoll', text: 'Protokoll', zeigen: protokollZeigen },
];

const app = document.getElementById('app');
const zustand = { vorlage: null }; // z. B. Meldung aus dem Feedback vorbereiten

export function gehe(pfad, vorlage = null) {
  zustand.vorlage = vorlage;
  if (location.hash === '#/' + pfad) seiteZeigen(); else location.hash = '#/' + pfad;
}

function loginZeigen(fehler = '') {
  const name = h('input', { class: 'feld', id: 'name', autocomplete: 'username', required: true });
  const pw = h('input', { class: 'feld', id: 'pw', type: 'password', autocomplete: 'current-password', required: true });
  const knopf = h('button', { class: 'knopf', type: 'submit' }, 'Anmelden');
  const meldung = h('p', { class: 'fehlertext', role: 'alert' }, fehler);
  const form = h('form', { class: 'login karte', onsubmit: async (e) => {
    e.preventDefault();
    knopf.disabled = true; meldung.textContent = '';
    try {
      const r = await anmelden(name.value.trim(), pw.value);
      if (r.ok) { pw.value = ''; geruestZeigen(); } else meldung.textContent = fehlerText(r.fehler);
    } catch { meldung.textContent = 'Server nicht erreichbar.'; }
    knopf.disabled = false;
  } },
  h('img', { src: '../icons/icon-192.png', alt: '', class: 'login-bild' }),
  h('h1', {}, 'Idle Church · Admin'),
  h('label', { for: 'name' }, 'Benutzername'), name,
  h('label', { for: 'pw' }, 'Passwort'), pw,
  meldung, knopf);
  leeren(app, h('div', { class: 'login-seite' }, form));
  name.focus();
}

let inhalt = null;
let nav = null;

function geruestZeigen() {
  nav = h('nav', { class: 'nav', 'aria-label': 'Bereiche' },
    ...SEITEN.map((s) => h('a', { href: '#/' + s.id, 'data-seite': s.id }, h('span', {}, s.text), s.zahl ? h('span', { class: 'zaehler', 'data-zahl': s.zahl, hidden: true }) : null)));
  inhalt = h('section', { class: 'inhalt' });
  leeren(app, h('div', { class: 'geruest' },
    h('aside', { class: 'leiste' },
      h('div', { class: 'marke-kopf' }, h('img', { src: '../icons/icon-192.png', alt: '' }), h('span', {}, 'Idle Church', h('small', {}, 'Admin'))),
      nav,
      h('div', { class: 'leiste-fuss' }, h('span', {}, adminName()),
        h('button', { class: 'knopf klein zweit', onclick: async () => { await abmelden(); loginZeigen(); } }, 'Abmelden'),
        h('a', { href: '../', target: '_blank', rel: 'noopener' }, 'Zum Spiel ↗'))),
    inhalt));
  if (!location.hash || location.hash === '#/') location.hash = '#/dashboard'; else seiteZeigen();
  zaehlerHolen();
}

export async function zaehlerHolen() {
  try {
    const [d, ideen] = await Promise.all([admin('dashboard'), adminSpielideen('zahl').catch(() => null)]);
    if (d && ideen) d.spielideen_offen = ideen.offen;
    for (const el of nav?.querySelectorAll('[data-zahl]') || []) {
      const n = Number(d?.[el.dataset.zahl]) || 0;
      el.textContent = n; el.hidden = n === 0;
    }
  } catch { /* Zähler sind nur Beiwerk: bei Netz-/Sitzungsfehler bleiben die Zahlen im Menü stehen */ }
}

async function seiteZeigen() {
  if (!angemeldet()) return loginZeigen();
  if (!inhalt) return geruestZeigen();
  const [id, param] = location.hash.replace(/^#\//, '').split('/');
  const seite = SEITEN.find((s) => s.id === id) || SEITEN[0];
  for (const a of nav.querySelectorAll('a')) a.classList.toggle('aktiv', a.dataset.seite === seite.id);
  const vorlage = zustand.vorlage; zustand.vorlage = null;
  leeren(inhalt);
  inhalt.scrollTo?.(0, 0);
  try {
    if (seite.id === 'spieler' && param) await spielerDetailZeigen(inhalt, decodeURIComponent(param));
    else await seite.zeigen(inhalt, { vorlage });
  } catch (e) {
    if (e.message !== 'sitzung') leeren(inhalt, h('p', { class: 'fehlertext' }, 'Server nicht erreichbar: ' + e.message));
  }
}

ablaufMelden(() => { inhalt = null; hinweis('Sitzung abgelaufen – bitte neu anmelden.', 'fehler'); loginZeigen(); });
window.addEventListener('hashchange', seiteZeigen);
if (angemeldet()) geruestZeigen(); else loginZeigen();
