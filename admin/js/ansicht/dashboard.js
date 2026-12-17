// ADMIN – Übersicht: Kennzahlen, KI-Kosten, Sitzungen je Tag, Versionen, Top 10, neues Feedback, Spiel teilen (ab 0.84.0).
import { admin, adminTeilen } from '../server.js';
import { h, leeren, kopf, laedt, leer } from './dom.js';
import { zahl, datum, tageAuffuellen, dauerText } from '../logik.js';
import { versionenLaden, aktuelleVersion } from '../github.js';

const KI_GRENZE = 2; // $ pro Tag (Server: idlechurch_ki_budget, ab 0.73.0)

function kachel(titel, wert, link = '', art = '') {
  const inhalt = [h('span', { class: 'kachel-wert' }, zahl(wert)), h('span', { class: 'kachel-titel' }, titel)];
  return link ? h('a', { class: `kachel ${art}`, href: link }, ...inhalt) : h('div', { class: `kachel ${art}` }, ...inhalt);
}

// Säulen „Sitzungen je Tag“ (eine Reihe, eine Farbe, Wert beim Überfahren + Tabelle darunter)
function saeulen(tage) {
  const max = Math.max(1, ...tage.map((t) => t.sitzungen));
  const B = 600, H = 160, unten = 22, breite = B / tage.length;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
  svg.setAttribute('class', 'saeulen');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Sitzungen je Tag, letzte 14 Tage');
  const linie = document.createElementNS(ns, 'line');
  Object.entries({ x1: 0, x2: B, y1: H - unten, y2: H - unten, class: 'achse' }).forEach(([k, v]) => linie.setAttribute(k, v));
  svg.append(linie);
  tage.forEach((t, i) => {
    const hoehe = Math.round((t.sitzungen / max) * (H - unten - 18));
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'saeule');
    const titel = document.createElementNS(ns, 'title');
    titel.textContent = `${t.tag}: ${zahl(t.sitzungen)} Sitzungen, ${zahl(t.minuten)} Min.`;
    const ziel = document.createElementNS(ns, 'rect'); // große Trefferfläche
    Object.entries({ x: i * breite, y: 0, width: breite, height: H - unten, class: 'treffer' }).forEach(([k, v]) => ziel.setAttribute(k, v));
    const r = document.createElementNS(ns, 'path');
    const x = i * breite + 4, w = breite - 8, y = H - unten - hoehe, rad = Math.min(4, hoehe, w / 2);
    r.setAttribute('d', hoehe > 0 ? `M${x},${H - unten} V${y + rad} Q${x},${y} ${x + rad},${y} H${x + w - rad} Q${x + w},${y} ${x + w},${y + rad} V${H - unten} Z` : '');
    r.setAttribute('class', 'balken');
    const tag = document.createElementNS(ns, 'text');
    Object.entries({ x: i * breite + breite / 2, y: H - 6, class: 'achsen-text' }).forEach(([k, v]) => tag.setAttribute(k, v));
    tag.textContent = t.tag.slice(8) + '.';
    g.append(titel, ziel, r, tag);
    if (i === tage.length - 1 || t.sitzungen === max) {
      const wert = document.createElementNS(ns, 'text');
      Object.entries({ x: i * breite + breite / 2, y: y - 5, class: 'wert-text' }).forEach(([k, v]) => wert.setAttribute(k, v));
      wert.textContent = zahl(t.sitzungen);
      g.append(wert);
    }
    svg.append(g);
  });
  return svg;
}

// ab 0.84.0 (Wunsch Lukas): Spiel teilen – verschickt, kopiert, geöffnet, Konten (anonym, gesamt + letzte 7 Tage)
const TEILEN_ARTEN = [['geteilt', 'verschickt'], ['kopiert', 'Link kopiert'], ['geoeffnet', 'Link geöffnet'], ['konto', 'Konto erstellt']];
function teilenKarte(t) {
  const kopfZeile = h('h2', {}, 'Spiel teilen');
  if (!t || t.fehler) return h('div', { class: 'karte' }, kopfZeile, leer('Noch keine Daten (SQL 0.84.0 eingespielt?).'));
  const tage = [...new Set((t.tage || []).map((x) => x.tag))].slice(0, 7);
  const wert = (tag, art) => (t.tage || []).find((x) => x.tag === tag && x.art === art)?.anzahl || 0;
  return h('div', { class: 'karte' }, kopfZeile,
    h('p', { class: 'leise klein' }, 'Anonym, nur Spieler mit „Nutzungsdaten teilen“. Geöffnet und Konto: je Gerät einmal.'),
    h('div', { class: 'kacheln' }, ...TEILEN_ARTEN.map(([art, titel]) => kachel(titel, t.gesamt?.[art] || 0))),
    tage.length ? h('table', { class: 'tabelle klein' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Tag'), ...TEILEN_ARTEN.map(([, titel]) => h('th', { class: 'zahl' }, titel)))),
      h('tbody', {}, ...tage.map((tag) => h('tr', {}, h('td', {}, tag), ...TEILEN_ARTEN.map(([art]) => h('td', { class: 'zahl' }, zahl(wert(tag, art)))))))) : leer('Noch nichts geteilt.'));
}

// ab 17.12.2026 (Wunsch Lukas): welche Version ist live, seit wann, und die beiden davor (GitHub-Pages-Deployments)
function versionKarte() {
  const karte = h('div', { class: 'karte' }, h('h2', {}, 'Version live'), h('p', { class: 'leise' }, 'lädt …'));
  const zeile = (v) => h('li', {}, h('strong', {}, v.version), ` (${v.stand}) · ${datum(v.seit)}`,
    v.bis ? ` bis ${datum(v.bis)} · ${dauerText(v.dauerMin)}` : '', v.unsicher ? h('span', { class: 'leise' }, ' (Beginn evtl. früher)') : '');
  versionenLaden().then((liste) => {
    const [jetzt, ...davor] = liste;
    if (!jetzt) throw new Error('leer');
    leeren(karte, h('h2', {}, 'Version live'),
      h('p', {}, h('span', { class: 'kachel-wert' }, jetzt.version), ` (${jetzt.stand})`),
      h('p', {}, `seit ${datum(jetzt.seit)} · ${dauerText(jetzt.dauerMin)}${jetzt.unsicher ? ' (mindestens)' : ''}`),
      davor.length ? h('div', {}, h('p', { class: 'leise klein' }, 'Davor:'), h('ul', { class: 'liste' }, ...davor.map(zeile))) : '',
      h('p', { class: 'leise klein' }, 'Quelle: GitHub-Pages-Deployments (live = erstes Deployment mit dieser Version).'));
  }).catch(() => aktuelleVersion().then((v) => v, () => null).then((v) => {
    leeren(karte, h('h2', {}, 'Version live'),
      h('p', {}, h('span', { class: 'kachel-wert' }, v || '–')),
      h('p', { class: 'leise klein' }, 'Verlauf gerade nicht abrufbar (GitHub nicht erreichbar) – später „Neu laden“.'));
  }));
  return karte;
}

export async function dashboardZeigen(ziel) {
  leeren(ziel, kopf('Übersicht'), laedt());
  const teilenAnfrage = adminTeilen().catch((f) => { if (f?.message === 'sitzung') throw f; return null; });
  const d = await admin('dashboard');
  const teilen = await teilenAnfrage;
  const ki = d.ki || [];
  const heute = ki[0] && ki[0].tag === new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date()) ? ki[0] : { dollar: 0, anfragen: 0 };
  const anteil = Math.min(100, (Number(heute.dollar) / KI_GRENZE) * 100);
  const tage = tageAuffuellen(d.tage);

  leeren(ziel,
    kopf('Übersicht', h('button', { class: 'knopf zweit klein', onclick: () => dashboardZeigen(ziel) }, 'Neu laden')),
    h('div', { class: 'kacheln' },
      kachel('Konten', d.konten), kachel('heute aktiv', d.aktiv_heute), kachel('aktiv (7 Tage)', d.aktiv_7), kachel('neu (7 Tage)', d.neu_7),
      kachel('Feedback offen', d.feedback_offen, '#/feedback', d.feedback_offen ? 'hervor' : ''),
      kachel('Meldungen ungelesen', d.meldungen_offen, '#/meldungen'),
      kachel('neue Schalter', d.schalter_neu, '#/schalter', d.schalter_neu ? 'hervor' : '')),
    versionKarte(),
    h('div', { class: 'raster zwei' },
      h('div', { class: 'karte' },
        h('h2', {}, 'Sitzungen je Tag (letzte 14 Tage)'),
        h('p', { class: 'leise klein' }, 'Aus den anonymen Nutzungsdaten (nur Spieler mit „Nutzungsdaten teilen“).'),
        saeulen(tage)),
      h('div', { class: 'karte' },
        h('h2', {}, 'KI-Kosten (Sprechende Charaktere)'),
        h('div', { class: 'meter', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': KI_GRENZE, 'aria-valuenow': heute.dollar },
          h('div', { class: 'meter-fuell', style: null, 'data-anteil': Math.round(anteil) })),
        h('p', {}, `Heute ${zahl(heute.dollar)} $ von ${KI_GRENZE} $ · ${zahl(heute.anfragen)} Anfragen`),
        ki.length ? h('table', { class: 'tabelle klein' }, h('tbody', {}, ...ki.map((k) => h('tr', {}, h('td', {}, k.tag), h('td', { class: 'zahl' }, `${zahl(k.dollar)} $`), h('td', { class: 'zahl' }, `${zahl(k.anfragen)} Anfr.`))))) : leer('Noch keine Kosten.'))),
    h('div', { class: 'raster drei' },
      h('div', { class: 'karte' }, h('h2', {}, 'Versionen (letzte 3 Tage)'),
        d.versionen?.length ? h('table', { class: 'tabelle' }, h('tbody', {}, ...d.versionen.map((v) => h('tr', {}, h('td', {}, v.version), h('td', { class: 'zahl' }, `${zahl(v.sitzungen)} Sitzungen`))))) : leer('Keine Daten.')),
      h('div', { class: 'karte' }, h('h2', {}, 'Top 10 Prestige'),
        h('ol', { class: 'liste' }, ...(d.top || []).map((t) => h('li', {}, h('a', { href: `#/spieler/${t.id}` }, t.name), h('span', { class: 'zahl' }, zahl(t.prestige)))))),
      h('div', { class: 'karte' }, h('h2', {}, 'Neues Feedback'),
        d.feedback?.length ? h('ul', { class: 'liste' }, ...d.feedback.map((f) => h('li', { class: 'block' },
          h('span', { class: `marke ${f.art}` }, f.art === 'bug' ? 'Bug' : 'Wunsch'), ' ', h('strong', {}, f.name || '–'), ' · ', h('span', { class: 'leise' }, datum(f.erstellt)),
          h('p', { class: 'auszug' }, f.text)))) : leer('Alles erledigt 🎉'),
        h('a', { href: '#/feedback' }, 'Alle ansehen →'))),
    teilenKarte(teilen));
  // Breite per Eigenschaft (CSP erlaubt keine style-Attribute aus Text)
  ziel.querySelector('.meter-fuell').style.width = anteil + '%';
}
