// ADMIN – Event-Kalender (ab 0.92.0, Wunsch Lukas 10.12.2026: „Events als Blöcke ziehen … neue aus meinen Vorlagen reinziehen …
// Belohnungen einstellen“). Zeitleiste mit einem Block je Event (Farbe nach Vorlage), Ziehen = verschieben, Griff rechts = Ende ändern,
// Vorlagen-Leiste: Kärtchen in den Kalender ziehen (oder antippen) = neues Event. Antippen eines Blocks = Details + Belohnungen.
// Server: idlechurch_admin_kalender (liste/anlegen/belohnungen/loeschen), Verschieben über idlechurch_admin('event_zeiten').
// Im Spiel wirken Kalender-Events und Panel-Belohnungen nur bei Schalter „serverevents“ (js/logik/serverevents.js).
import { admin, adminKalender } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke } from './dom.js';
import { datum, zahl, STUFEN, fehlerText, TAG, zeitenDaten, eventVerschieben, eventDauerAendern, ziehbar, runden, startAmTag, tagVon,
  eventAusVorlage, vorlagenVon, familie, kalenderBereich, spurenVerteilen, zuEingabe, vonEingabe } from '../logik.js';
import { EVENTS } from '../../../js/inhalte/events/index.js';
import { TEXTE } from '../../../js/inhalte/texte.js';
import { ALLE_CHARAKTERE } from '../../../js/inhalte/mitarbeiter/index.js';
import { belohnungenFehler, belohnungenSauber, BELOHNUNG_GRENZEN } from '../../../js/logik/eventbelohnungen.js';

const PX_TAG = 44; // Breite eines Tages in der Zeitleiste
const SPUR = 58; // Höhe einer Zeile
const ZONE = 'Europe/Berlin';
let gewaehlt = null; // id des geöffneten Events (bleibt beim Neuladen der Seite)

const codeEvent = (id) => EVENTS.find((x) => x.id === id) || null;
const vorlageVon = (e) => codeEvent(e.vorlage || e.id);
const eventName = (e) => TEXTE.events?.[vorlageVon(e)?.texteVon]?.titel || e.vorlage || e.id;
const charakterName = (id) => ALLE_CHARAKTERE.find((c) => c.id === id)?.name || id;
const ms = (iso) => Date.parse(iso);
const tagKurz = (x) => new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(x);
const dauerText = (a, b) => { const std = Math.round((b - a) / 3600000); return std < 48 ? `${std} h` : std % 24 ? `≈ ${Math.round(std / 24)} Tage` : `${std / 24} Tage`; };

function status(e, jetzt = Date.now()) {
  if (ms(e.start) > jetzt) return marke('geplant');
  if (ms(e.ende) > jetzt) return marke('läuft', 'an');
  if (ms(e.belohnung_bis) > jetzt) return marke('Belohnung abholbar', 'tester');
  return marke('vorbei', 'aus');
}

// ---------- Belohnungen bearbeiten ----------
function belohnungenEditor(start, mitJe) {
  const liste = JSON.parse(JSON.stringify(start?.length ? start : [{ bis: null, segen: 0 }]));
  const el = h('div', { class: 'belohnungen' });
  const zahlFeld = (s, f, max, titel) => h('input', { class: 'feld kurz', type: 'number', min: 0, max, value: s[f] || 0, 'aria-label': titel, title: titel,
    oninput: (ev) => { s[f] = Math.floor(Number(ev.target.value) || 0); } });
  const kartenFeld = (s) => {
    const chips = h('div', { class: 'chips' });
    const zeichnen = () => leeren(chips, ...Object.entries(s.karten || {}).map(([id, n]) => h('span', { class: 'chip' }, `${n}× ${charakterName(id)}`,
      h('button', { class: 'chip-weg', type: 'button', 'aria-label': 'Karte entfernen', onclick: () => { delete s.karten[id]; zeichnen(); } }, '×'))));
    const wahl = h('select', { class: 'feld', 'aria-label': 'Karte' }, h('option', { value: '' }, '+ Karte …'),
      ...[...ALLE_CHARAKTERE].sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id, 'de')).map((c) => h('option', { value: c.id }, c.name || c.id)));
    wahl.addEventListener('change', () => {
      if (!wahl.value) return;
      s.karten = s.karten || {};
      s.karten[wahl.value] = Math.min(BELOHNUNG_GRENZEN.karten, (s.karten[wahl.value] || 0) + 1);
      wahl.value = ''; zeichnen();
    });
    zeichnen();
    return h('div', { class: 'karten-zelle' }, chips, wahl);
  };
  const zeichnen = () => leeren(el, h('table', { class: 'tabelle belohnung-tabelle' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Platz bis'), h('th', {}, 'Segen'), h('th', { title: 'zufällige ultra-seltene Karten' }, 'Ultra'),
      h('th', { title: 'zufällige epische Karten' }, 'Episch'), mitJe ? h('th', { title: 'Karten je Event-Charakter der Vorlage' }, 'je Event-Ch.') : null,
      h('th', {}, 'Feste Karten'), h('th', {}, ''))),
    h('tbody', {}, ...liste.map((s, i) => h('tr', {},
      h('td', {}, h('input', { class: 'feld kurz', type: 'number', min: 1, placeholder: 'alle', value: s.bis ?? '', 'aria-label': 'Platz bis (leer = alle übrigen)',
        title: 'leer = alle übrigen Plätze', oninput: (ev) => { s.bis = ev.target.value === '' ? null : Math.floor(Number(ev.target.value)); } })),
      h('td', {}, zahlFeld(s, 'segen', BELOHNUNG_GRENZEN.segen, 'Segen')),
      h('td', {}, zahlFeld(s, 'ultra', BELOHNUNG_GRENZEN.zufall, 'Ultra-seltene Karten (zufällig)')),
      h('td', {}, zahlFeld(s, 'episch', BELOHNUNG_GRENZEN.zufall, 'Epische Karten (zufällig)')),
      mitJe ? h('td', {}, zahlFeld(s, 'je', BELOHNUNG_GRENZEN.zufall, 'Karten je Event-Charakter')) : null,
      h('td', {}, kartenFeld(s)),
      h('td', {}, liste.length > 1 ? h('button', { class: 'knopf-link klein gefahr', type: 'button', onclick: () => { liste.splice(i, 1); zeichnen(); } }, 'weg') : null))))),
  liste.length < BELOHNUNG_GRENZEN.staffeln ? h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => {
    const letzte = liste[liste.length - 1];
    const vorher = liste.length > 1 ? liste[liste.length - 2].bis || 0 : 0;
    liste.splice(liste.length - (letzte.bis === null ? 1 : 0), 0, { bis: vorher + 1, segen: 0 });
    zeichnen();
  } }, '+ Staffel') : null,
  h('p', { class: 'leise klein' }, 'Platz leer = alle übrigen Plätze (nur letzte Zeile). Ultra/Episch = zufällige Karten dieser Seltenheit.'));
  zeichnen();
  const wert = () => belohnungenSauber(liste);
  const fehler = () => belohnungenFehler(wert(), (id) => ALLE_CHARAKTERE.some((c) => c.id === id));
  return { el, wert, fehler };
}

// ---------- Neues Event aus einer Vorlage ----------
async function anlegen(v, startIso, events, neu) {
  const d = eventAusVorlage(v, startIso, events.map((e) => e.id));
  const id = h('input', { class: 'feld', value: d.event, maxlength: 40, 'aria-label': 'id' });
  const felder = [['start', 'Start'], ['ende', 'Ende'], ['rangliste_ende', 'Rangliste endet'], ['belohnung_bis', 'Belohnung abholbar bis']]
    .map(([f, text]) => ({ f, text, el: h('input', { class: 'feld', type: 'datetime-local', value: zuEingabe(d[f]), 'aria-label': text }) }));
  // Start ändern → alle anderen Zeiten wandern mit
  felder[0].el.addEventListener('change', () => {
    const neuStart = vonEingabe(felder[0].el.value);
    if (!neuStart) return;
    const delta = ms(neuStart) - ms(d.start);
    for (const x of felder.slice(1)) { const alt = vonEingabe(x.el.value); if (alt) x.el.value = zuEingabe(new Date(ms(alt) + delta).toISOString()); }
    d.start = neuStart;
  });
  const editor = belohnungenEditor(d.belohnungen, (v.charaktere || []).length > 0);
  const zusatz = h('div', { class: 'formular' },
    h('label', {}, 'id (für Rangliste und Schalter, nur a–z, 0–9, -)', id),
    h('div', { class: 'raster zwei eng' }, ...felder.map((x) => h('label', {}, x.text, x.el))),
    h('h3', {}, 'Belohnungen (Startwerte aus der Vorlage)'), editor.el);
  const daten = () => ({ ...d, event: id.value.trim(), ...Object.fromEntries(felder.map((x) => [x.f, vonEingabe(x.el.value)])), belohnungen: editor.wert() });
  const pruefen = () => {
    const x = daten();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.event) || x.event.length < 3 || x.event.length > 40) return 'id: 3–40 Zeichen, nur a–z, 0–9 und einzelne Bindestriche.';
    if (events.some((e) => e.id === x.event)) return 'Diese id gibt es schon.';
    if (!x.start || !x.ende || !x.rangliste_ende || !x.belohnung_bis) return 'Bitte alle Zeiten ausfüllen.';
    if (!(ms(x.start) < ms(x.ende) && ms(x.rangliste_ende) > ms(x.start) && ms(x.belohnung_bis) >= ms(x.rangliste_ende))) return 'Start < Ende, Rangliste nach Start, Belohnung nach Rangliste.';
    return editor.fehler();
  };
  if (!await bestaetigen({ titel: `Neues Event: ${eventName({ id: v.id })}`, knopf: 'Anlegen', zusatz, pruefen,
    text: 'Bilder, Texte, Welt und Werte kommen von der Vorlage. Das Event startet erst nur für Tester (Schalter „event:<id>“).' })) return;
  const x = daten();
  const r = await adminKalender('anlegen', x);
  if (r?.ok) { hinweis(`„${x.event}“ angelegt (nur Tester)`); gewaehlt = x.event; neu(); } else hinweis(fehlerText(r?.fehler), 'fehler');
}

// ---------- Details eines Events ----------
function stufenWahl(e, neu) {
  return h('div', { class: 'stufen' }, ...STUFEN.map((st) => {
    const k = h('button', { class: `stufe stufe-${st.id}${e.schalter === st.id ? ' aktiv' : ''}`, 'aria-pressed': String(e.schalter === st.id) }, st.text);
    k.addEventListener('click', aktion(k, async () => {
      if (e.schalter === st.id) return;
      if (!await bestaetigen({ titel: `Event „${e.id}“: ${st.text}?`, text: 'Wirkt im Spiel spätestens nach 1 Minute.', gefahr: st.id === 'aus' })) return;
      const r = await admin('schalter_setzen', { name: 'event:' + e.id, stufe: st.id });
      if (r?.ok) { hinweis('Gesetzt'); neu(); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }));
    return k;
  }));
}

function details(e, neu) {
  const v = vorlageVon(e);
  const codeWerte = codeEvent(e.id)?.belohnungen || v?.belohnungen || [];
  const editor = belohnungenEditor(e.belohnungen || codeWerte, (v?.charaktere || []).length > 0);
  const speichern = h('button', { class: 'knopf klein' }, 'Belohnungen speichern');
  speichern.addEventListener('click', aktion(speichern, async () => {
    const f = editor.fehler();
    if (f) return hinweis(f, 'fehler');
    if (!await bestaetigen({ titel: `Belohnungen von „${e.id}“ speichern?`, text: 'Gilt im Spiel, solange Schalter „serverevents“ an ist (bei „Nur Tester“ nur für Tester).', knopf: 'Speichern' })) return;
    const r = await adminKalender('belohnungen', { event: e.id, belohnungen: editor.wert() });
    if (r?.ok) { hinweis('Belohnungen gespeichert'); neu(); } else hinweis(fehlerText(r?.fehler), 'fehler');
  }));
  let zurueck = null;
  if (e.belohnungen) {
    zurueck = h('button', { class: 'knopf-link klein' }, e.vorlage ? 'Wieder die der Vorlage' : 'Wieder die aus dem Code');
    zurueck.addEventListener('click', aktion(zurueck, async () => {
      if (!await bestaetigen({ titel: 'Eigene Belohnungen löschen?', text: 'Danach gelten wieder die Belohnungen aus dem Code.', knopf: 'Zurücksetzen' })) return;
      const r = await adminKalender('belohnungen', { event: e.id, belohnungen: null });
      if (r?.ok) { hinweis('Zurückgesetzt'); neu(); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }));
  }
  let weg = null;
  if (e.vorlage && ms(e.start) > Date.now() && !Number(e.teilnehmer)) {
    weg = h('button', { class: 'knopf-link klein gefahr' }, 'Event löschen');
    weg.addEventListener('click', aktion(weg, async () => {
      if (!await bestaetigen({ titel: `„${e.id}“ löschen?`, text: 'Event, Rangliste und Schalter werden entfernt.', knopf: 'Löschen', gefahr: true })) return;
      const r = await adminKalender('loeschen', { event: e.id });
      if (r?.ok) { hinweis('Gelöscht'); gewaehlt = null; neu(); } else hinweis(fehlerText(r?.fehler), 'fehler');
    }));
  }
  return h('article', { class: `karte kal-details fam-rand-${familie(e)}` },
    h('div', { class: 'zeile zwischen' }, h('h2', {}, eventName(e), ' ', h('code', { class: 'leise klein' }, e.id)),
      h('div', { class: 'zeile' }, status(e), e.vorlage ? marke(`aus Kalender · Vorlage ${e.vorlage}`, 'tester') : marke('aus dem Code'),
        h('button', { class: 'knopf-link klein', onclick: (ev) => { gewaehlt = null; ev.target.closest('.kal-details')?.remove(); document.querySelector('.kal-block.gewaehlt')?.classList.remove('gewaehlt'); } }, 'schließen'))),
    h('p', { class: 'klein' }, `${datum(e.start)} – ${datum(e.ende)} (${dauerText(ms(e.start), ms(e.ende))}) · Rangliste bis ${datum(e.rangliste_ende)} · Belohnung bis ${datum(e.belohnung_bis)} · ${zahl(e.teilnehmer)} Teilnehmer`),
    h('p', { class: 'leise klein' }, 'Genaue Zeiten, Test-Start, Ankündigung und Rangliste: ', h('a', { href: '#/events' }, 'Events & Tester')),
    e.schalter ? stufenWahl(e, neu) : h('p', { class: 'leise klein' }, 'Kein Schalter für dieses Event.'),
    h('h3', {}, 'Belohnungen ', e.belohnungen ? marke('im Panel eingestellt', 'tester') : marke(e.vorlage ? 'wie die Vorlage' : 'aus dem Code')),
    editor.el, h('div', { class: 'zeile' }, speichern, zurueck, weg));
}

// ---------- Zeitleiste ----------
function zeitleiste(d, { waehlen, neu }) {
  const jetzt = Date.now();
  const { von, bis } = kalenderBereich(d.events, jetzt);
  const tage = Math.round((bis - von) / TAG);
  const x = (t) => ((t - von) / TAG) * PX_TAG;
  const spuren = spurenVerteilen(d.events);
  const anzahl = Math.max(2, ...[...spuren.values()].map((s) => s + 1));
  const breite = tage * PX_TAG;
  const fmt = (o) => new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, ...o });
  const kopfTage = [];
  for (let i = 0; i < tage; i++) {
    const mitte = von + i * TAG + TAG / 2;
    const wt = fmt({ weekday: 'short' }).format(mitte).replace('.', '');
    const tag = fmt({ day: 'numeric' }).format(mitte);
    const monat = tag === '1' || i === 0 ? fmt({ month: 'short', year: '2-digit' }).format(mitte) : '';
    kopfTage.push(h('div', { class: `kal-tag${/^(Sa|So)/.test(wt) ? ' wochenende' : ''}${tagVon(mitte) === tagVon(jetzt) ? ' heute' : ''}`, style: `left:${i * PX_TAG}px;width:${PX_TAG}px` },
      monat ? h('b', { class: 'kal-monat' }, monat) : null, h('small', {}, wt), h('span', {}, tag)));
  }
  const flaeche = h('div', { class: 'kal-flaeche', style: `width:${breite}px;height:${anzahl * SPUR + 8}px` },
    ...kopfTage.map((_, i) => h('div', { class: `kal-spalte${kopfTage[i].classList.contains('wochenende') ? ' wochenende' : ''}`, style: `left:${i * PX_TAG}px;width:${PX_TAG}px` })),
    h('div', { class: 'kal-jetzt', style: `left:${x(jetzt)}px`, title: 'jetzt' }));
  for (const e of d.events) {
    const a = ms(e.start); const b = ms(e.ende); const c = ms(e.belohnung_bis) || b;
    if (c < von || a > bis) continue;
    const art = ziehbar(e, jetzt);
    const top = spuren.get(e.id) * SPUR + 6;
    const schweif = h('div', { class: `kal-schweif fam-${familie(e)}`, style: `left:${x(b)}px;top:${top + 34}px;width:${Math.max(0, x(c) - x(b))}px`, title: `Belohnung abholbar bis ${datum(e.belohnung_bis)}` });
    const griff = art ? h('span', { class: 'kal-griff', title: 'Ende ziehen', 'aria-hidden': 'true' }) : null;
    const zeit = h('span', { class: 'kal-zeit' }, `${tagKurz(a)} – ${tagKurz(b)}`);
    const el = h('div', { class: `kal-block fam-${familie(e)}${art ? ` zieh-${art}` : ' vorbei'}${e.id === gewaehlt ? ' gewaehlt' : ''}${e.schalter === 'aus' ? ' aus' : ''}`,
      style: `left:${x(a)}px;top:${top}px;width:${Math.max(14, x(b) - x(a))}px`, tabindex: 0, role: 'button', 'data-id': e.id,
      'aria-label': `${eventName(e)} ${e.id}, ${datum(e.start)} bis ${datum(e.ende)}` },
    h('span', { class: 'kal-name' }, eventName(e), e.schalter === 'tester' ? h('i', { class: 'kal-stufe', title: 'nur Tester' }, 'T') : null), zeit, griff);
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); waehlen(e); } });
    el.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0) return;
      ev.preventDefault(); // kein Markieren von Text beim Ziehen
      const nurEnde = ev.target === griff;
      const darf = art === 'ganz' || (nurEnde && art);
      const startX = ev.clientX;
      let dx = 0; let bewegt = false;
      el.setPointerCapture(ev.pointerId);
      const zuruecksetzen = () => { el.style.transform = ''; el.style.width = `${Math.max(14, x(b) - x(a))}px`; schweif.style.transform = ''; zeit.textContent = `${tagKurz(a)} – ${tagKurz(b)}`; el.classList.remove('zieht'); };
      const bewegen = (m) => {
        dx = m.clientX - startX;
        if (Math.abs(dx) > 5) bewegt = true;
        if (!bewegt || !darf) return;
        el.classList.add('zieht');
        const delta = runden((dx / PX_TAG) * TAG);
        const px = (delta / TAG) * PX_TAG;
        if (nurEnde) {
          el.style.width = `${Math.max(14, x(b) - x(a) + px)}px`; schweif.style.transform = `translateX(${px}px)`;
          zeit.textContent = `${tagKurz(a)} – ${tagKurz(Math.max(a + 3600000, b + delta))}`;
        } else {
          el.style.transform = `translateX(${px}px)`; schweif.style.transform = `translateX(${px}px)`;
          zeit.textContent = `${tagKurz(a + delta)} – ${tagKurz(b + delta)}`;
        }
      };
      const ende = async (abbruch) => {
        el.removeEventListener('pointermove', bewegen);
        el.removeEventListener('pointerup', hoch);
        el.removeEventListener('pointercancel', weg);
        if (abbruch) return zuruecksetzen();
        if (!bewegt) return waehlen(e);
        if (!darf) return zuruecksetzen();
        const delta = runden((dx / PX_TAG) * TAG);
        if (!delta) return zuruecksetzen();
        const n = nurEnde ? eventDauerAendern(e, b + delta) : eventVerschieben(e, delta);
        const ok = await bestaetigen({ titel: `„${eventName(e)}“ ${nurEnde ? 'Ende ändern' : 'verschieben'}?`, knopf: 'Speichern', text: [
          `Start: ${datum(n.start)}`, `Ende: ${datum(n.ende)} (${dauerText(ms(n.start), ms(n.ende))})`, `Rangliste bis: ${datum(n.rangliste_ende)}`,
          `Belohnung bis: ${datum(n.belohnung_bis)}`,
          !e.vorlage && d.eventzeiten !== 'an' ? `Hinweis: Schalter „eventzeiten“ steht auf „${d.eventzeiten || '–'}“ – im Spiel gilt die neue Zeit ${d.eventzeiten === 'tester' ? 'nur für Tester' : 'noch nicht'}.` : null,
        ].filter(Boolean) });
        if (!ok) return zuruecksetzen();
        const r = await admin('event_zeiten', zeitenDaten(n));
        if (r?.ok) { hinweis('Zeiten gespeichert'); gewaehlt = e.id; neu(); } else { hinweis(fehlerText(r?.fehler), 'fehler'); zuruecksetzen(); }
      };
      const hoch = () => ende(false);
      const weg = () => ende(true);
      el.addEventListener('pointermove', bewegen);
      el.addEventListener('pointerup', hoch);
      el.addEventListener('pointercancel', weg);
    });
    flaeche.append(schweif, el);
  }
  const innen = h('div', { class: 'kal-innen', style: `width:${breite}px` }, h('div', { class: 'kal-kopf', style: `width:${breite}px` }, ...kopfTage), flaeche);
  const scroller = h('div', { class: 'kal-scroll' }, innen);
  requestAnimationFrame(() => { scroller.scrollLeft = Math.max(0, x(jetzt) - 3 * PX_TAG); });
  // Tag unter einer Bildschirm-Position (für Vorlagen, die hineingezogen werden) oder null
  const tagBei = (cx, cy) => {
    const r = scroller.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    const i = Math.floor((cx - innen.getBoundingClientRect().left) / PX_TAG);
    return i >= 0 && i < tage ? tagVon(von + i * TAG + TAG / 2) : null;
  };
  return { el: scroller, tagBei, markieren: (an) => scroller.classList.toggle('ziel', an) };
}

// ---------- Vorlagen-Leiste ----------
function vorlagenLeiste(d, leiste, neu) {
  return h('div', { class: 'kal-vorlagen' }, h('span', { class: 'leise klein' }, 'Vorlagen – in den Kalender ziehen oder antippen:'),
    ...vorlagenVon(EVENTS).map((v) => {
      const k = h('button', { class: `kal-vorlage fam-${familie(v)}`, type: 'button' },
        h('strong', {}, eventName({ id: v.id })), h('small', {}, dauerText(ms(v.start), ms(v.ende))));
      k.addEventListener('pointerdown', (ev) => {
        if (ev.button > 0) return;
        ev.preventDefault();
        k.setPointerCapture(ev.pointerId);
        const sx = ev.clientX; const sy = ev.clientY;
        let geist = null;
        const bewegen = (m) => {
          if (!geist && Math.hypot(m.clientX - sx, m.clientY - sy) < 6) return;
          if (!geist) { geist = h('div', { class: `kal-geist fam-${familie(v)}` }, eventName({ id: v.id })); document.body.append(geist); }
          geist.style.left = `${m.clientX}px`; geist.style.top = `${m.clientY}px`;
          const tag = leiste.tagBei(m.clientX, m.clientY);
          leiste.markieren(!!tag);
          geist.dataset.tag = tag ? new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit' }).format(new Date(`${tag}T12:00:00Z`)) : '';
        };
        const hoch = (m) => {
          k.removeEventListener('pointermove', bewegen);
          k.removeEventListener('pointerup', hoch);
          k.removeEventListener('pointercancel', hoch);
          leiste.markieren(false);
          const tag = geist && m.type === 'pointerup' ? leiste.tagBei(m.clientX, m.clientY) : null;
          const warGezogen = !!geist;
          geist?.remove();
          if (warGezogen && !tag) return;
          anlegen(v, startAmTag(tag || tagVon(Date.now() + TAG), v.start), d.events, neu);
        };
        k.addEventListener('pointermove', bewegen);
        k.addEventListener('pointerup', hoch);
        k.addEventListener('pointercancel', hoch);
      });
      return k;
    }));
}

export async function kalenderZeigen(ziel) {
  leeren(ziel, kopf('Event-Kalender'), laedt());
  const d = await adminKalender('liste');
  if (!Array.isArray(d?.events)) { leeren(ziel, kopf('Event-Kalender'), leer(fehlerText(d?.fehler || 'unbekannt'))); return; }
  const neu = () => kalenderZeigen(ziel);
  const detail = h('div', {});
  const waehlen = (e) => {
    gewaehlt = e.id;
    for (const b of ziel.querySelectorAll('.kal-block')) b.classList.toggle('gewaehlt', b.dataset.id === e.id);
    leeren(detail, details(e, neu));
    detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const leiste = zeitleiste(d, { waehlen, neu });
  const offen = d.events.find((e) => e.id === gewaehlt);
  if (offen) leeren(detail, details(offen, neu));
  leeren(ziel,
    kopf('Event-Kalender', h('button', { class: 'knopf zweit klein', onclick: neu }, 'Neu laden')),
    d.serverevents !== 'an' ? h('p', { class: 'hinweis-box' }, `Schalter „serverevents“ steht auf „${d.serverevents || '–'}“: neue Events und Belohnungen aus dem Kalender gelten im Spiel ${d.serverevents === 'tester' ? 'nur für Tester' : 'noch nicht'}. `,
      h('a', { href: '#/schalter' }, 'Zu den Schaltern')) : null,
    h('p', { class: 'leise klein' }, 'Block ziehen = verschieben (nur geplante Events), Griff rechts = Ende ändern, antippen = Details und Belohnungen. Gestrichelt: Belohnung abholbar. „T“ = nur Tester.'),
    vorlagenLeiste(d, leiste, neu),
    leiste.el,
    detail,
    d.events.length ? null : leer('Noch keine Events auf dem Server.'));
  if (offen) detail.scrollIntoView({ block: 'nearest' });
}
