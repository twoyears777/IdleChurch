// ADMIN – Ansicht: kleine Bausteine (Elemente bauen, Hinweise, Bestätigen). Spielerdaten nur als Text, nie als HTML.

export function h(tag, attr = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attr || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v; // ab 0.92.0: über CSSOM, die CSP (style-src 'self') sperrt style-Attribute
    else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled') el[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  anhaengen(el, kinder);
  return el;
}

function anhaengen(el, kinder) {
  for (const k of kinder) {
    if (k === null || k === undefined || k === false) continue;
    if (Array.isArray(k)) anhaengen(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export function leeren(el, ...kinder) {
  el.replaceChildren();
  anhaengen(el, kinder);
  return el;
}

export function hinweis(text, art = 'ok') {
  const box = document.getElementById('toasts');
  const t = h('div', { class: `toast toast-${art}`, role: art === 'fehler' ? 'alert' : 'status' }, text);
  box.append(t);
  setTimeout(() => t.remove(), art === 'fehler' ? 7000 : 3500);
}

// Bestätigen-Fenster. eingabe: Text, der genau eingetippt werden muss (z. B. Kontoname vor dem Löschen)
// ab 0.83.0: zusatz (Element unter dem Text, z. B. Felder), pruefen() → Fehlertext hält das Fenster offen
export function bestaetigen({ titel, text, knopf = 'Ja, ausführen', gefahr = false, eingabe = '', zusatz = null, pruefen = null }) {
  return new Promise((fertig) => {
    const feld = eingabe ? h('input', { type: 'text', class: 'feld', 'aria-label': 'Bestätigung', autocomplete: 'off' }) : null;
    const ok = h('button', { class: gefahr ? 'knopf gefahr' : 'knopf', disabled: !!eingabe }, knopf);
    const fehler = pruefen ? h('p', { class: 'fehlertext', role: 'alert' }) : null;
    const ende = (wert) => { dlg.close(); dlg.remove(); fertig(wert); };
    const dlg = h('dialog', { class: 'dialog' },
      h('h2', {}, titel),
      ...(Array.isArray(text) ? text : [text]).map((t) => h('p', {}, t)),
      eingabe ? h('p', { class: 'leise' }, 'Zum Bestätigen eintippen: ', h('strong', {}, eingabe)) : null,
      feld,
      zusatz,
      fehler,
      h('div', { class: 'zeile ende' }, h('button', { class: 'knopf zweit', onclick: () => ende(false) }, 'Abbrechen'), ok));
    if (feld) feld.addEventListener('input', () => { ok.disabled = feld.value !== eingabe; });
    ok.addEventListener('click', () => {
      const f = pruefen ? pruefen() : '';
      if (f) { fehler.textContent = f; return; }
      ende(true);
    });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); ende(false); });
    document.body.append(dlg);
    dlg.showModal();
    (feld || ok).focus();
  });
}

// Knopf, der während der Aktion gesperrt ist; Fehler kommen als Hinweis
export function aktion(knopf, fn) {
  return async (...a) => {
    knopf.disabled = true;
    try { await fn(...a); } catch (e) { if (e.message !== 'sitzung') hinweis('Server nicht erreichbar: ' + e.message, 'fehler'); }
    finally { knopf.disabled = false; }
  };
}

export const marke = (text, art = '') => h('span', { class: `marke ${art}` }, text);
export const kopf = (titel, ...rechts) => h('header', { class: 'seitenkopf' }, h('h1', {}, titel), h('div', { class: 'zeile' }, ...rechts));
export const laedt = () => h('p', { class: 'leise laedt' }, 'Lädt …');
export const leer = (text) => h('p', { class: 'leer' }, text);

// ab 1.9.0 (Wunsch Lukas 17.12.2026): statt Scrollen in der Karte nur die ersten n Einträge, darunter „Alle X zeigen“.
// el = Tabelle (kürzt die Zeilen des tbody) oder Liste (ul/ol). Bei ≤ n Einträgen kommt el unverändert zurück.
export function gekuerzt(el, n = 10) {
  const eintraege = [...(el.tBodies?.[0] || el).children];
  if (eintraege.length <= n) return el;
  const rest = eintraege.slice(n);
  const knopf = h('button', { class: 'knopf-link klein mehr', type: 'button', 'aria-expanded': 'false' });
  const setzen = (offen) => {
    for (const e of rest) e.hidden = !offen;
    knopf.textContent = offen ? 'Weniger zeigen' : `Alle ${eintraege.length} zeigen`;
    knopf.setAttribute('aria-expanded', String(offen));
  };
  knopf.addEventListener('click', () => setzen(knopf.getAttribute('aria-expanded') !== 'true'));
  setzen(false);
  return h('div', {}, el, knopf);
}
