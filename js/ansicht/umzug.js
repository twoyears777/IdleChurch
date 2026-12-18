// ANSICHT: Seiten des Umzugs auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026). Eine ganze Seite vor dem Spiel
// (#umzug, Aussehen design/umzug.css), wird bei jedem Schritt neu gefüllt. Texte kommen fertig aus js/umzug.js (TEXTE.umzug),
// hier nur Aufbau. Keine Regeln, kein Netz.

// Teilen-Symbol von Safari (Viereck mit Pfeil nach oben), als Hilfe in der Anleitung
export const TEILEN_SVG = '<svg class="uz-teilen" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M7 10H5.5A1.5 1.5 0 0 0 4 11.5v8A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 18.5 10H17"/></svg>';

// Safari-Symbol (Kompass), als Hilfe für „In Safari öffnen“ (ab 1.9.2)
export const SAFARI_SVG = '<svg class="uz-teilen" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
const SYMBOLE = { teilen: TEILEN_SVG, safari: SAFARI_SVG };

// Text mit Platzhaltern [teilen] / [safari] → Knoten (nur diese festen SVGs, sonst nur Text)
function mitSymbolen(e, text) {
  String(text).split(/\[(teilen|safari)\]/).forEach((s, j) => {
    if (j % 2) e.insertAdjacentHTML('beforeend', SYMBOLE[s]); else e.appendChild(document.createTextNode(s));
  });
  return e;
}

function el(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function wurzel() {
  let w = document.getElementById('umzug');
  if (!w) {
    w = el('div');
    w.id = 'umzug';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    document.body.appendChild(w);
  }
  return w;
}

export function umzugSchliessen() {
  document.getElementById('umzug')?.remove();
}

// seite = { schritt, titel, symbol (Bild-Pfad), teile: [...], knoepfe: [...] }
// Teile: { art: 'text' | 'gross' | 'leise' | 'fehler' | 'gut' | 'wichtig', text } | { art: 'liste', punkte, fertig (Anzahl erledigt), titel, html }
//        | { art: 'code', titel, code, text } | { art: 'eingabe', platzhalter, wert, knopf, beiKnopf, beiEingabe }
//        | { art: 'laden', text } | { art: 'karte', teile }
// Knöpfe: { text, aktion, art: 'haupt' | 'neben' | 'leise', href, deaktiviert }
export function umzugSeite(seite) {
  const w = wurzel();
  w.textContent = '';
  const innen = el('div', 'uz-innen');
  if (seite.titel) {
    const kopf = el('div', 'uz-kopf');
    if (seite.symbol) { const b = el('img', 'uz-symbol'); b.src = seite.symbol; b.alt = ''; kopf.appendChild(b); }
    const k = el('div');
    if (seite.schritt) k.appendChild(el('div', 'uz-schritt', seite.schritt));
    k.appendChild(el('h1', '', seite.titel));
    kopf.appendChild(k);
    innen.appendChild(kopf);
  }
  for (const t of seite.teile || []) innen.appendChild(teil(t));
  const knoepfe = (seite.knoepfe || []).filter(Boolean);
  if (knoepfe.length) {
    const box = el('div', 'uz-knoepfe');
    for (const k of knoepfe) box.appendChild(knopf(k));
    innen.appendChild(box);
  }
  w.appendChild(innen);
  w.scrollTop = 0;
  return w;
}

function teil(t) {
  switch (t.art) {
    case 'gross': return el('p', 'uz-gross', t.text);
    case 'leise': return el('p', 'uz-leise', t.text);
    case 'fehler': { const e = el('p', 'uz-fehler', t.text); e.setAttribute('role', 'alert'); return e; }
    case 'gut': return el('p', 'uz-gut', t.text);
    case 'wichtig': { const e = mitSymbolen(el('p', 'uz-wichtig'), t.text); e.setAttribute('role', 'note'); return e; }
    case 'laden': {
      const box = el('div', 'uz-laden');
      box.appendChild(el('div', 'uz-kreis'));
      box.appendChild(el('p', 'uz-gross', t.text));
      return box;
    }
    case 'liste': {
      const box = el('div', 'uz-karte');
      if (t.titel) box.appendChild(el('h2', '', t.titel));
      const ol = el('ol', 'uz-liste');
      t.punkte.forEach((p, i) => {
        const li = el('li', i < (t.fertig || 0) ? 'uz-fertig' : '');
        li.appendChild(mitSymbolen(el('span'), p));
        ol.appendChild(li);
      });
      box.appendChild(ol);
      return box;
    }
    case 'code': {
      const box = el('div', 'uz-karte');
      if (t.titel) box.appendChild(el('h2', '', t.titel));
      box.appendChild(el('div', 'uz-code', t.code));
      if (t.text) box.appendChild(el('p', 'uz-leise', t.text));
      if (t.knopf) box.appendChild(knopf(t.knopf));
      return box;
    }
    case 'eingabe': {
      const box = el('div', 'uz-eingabe');
      const input = el('input');
      input.type = 'text';
      input.inputMode = 'text';
      input.autocapitalize = 'characters';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.maxLength = 12;
      input.placeholder = t.platzhalter || '';
      input.value = t.wert || '';
      input.setAttribute('aria-label', t.platzhalter || '');
      input.addEventListener('input', () => t.beiEingabe?.(input.value));
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') t.beiEnter?.(input.value); });
      box.appendChild(input);
      if (t.knopf) box.appendChild(knopf({ ...t.knopf, art: 'neben', aktion: () => t.knopf.aktion(input) }));
      return box;
    }
    case 'karte': {
      const box = el('div', 'uz-karte');
      for (const u of t.teile || []) box.appendChild(teil(u));
      return box;
    }
    default: return el('p', '', t.text);
  }
}

function knopf(k) {
  if (k.href) {
    const a = el('a', 'uz-knopf', k.text);
    a.href = k.href;
    a.target = '_blank';
    a.rel = 'noopener';
    if (k.aktion) a.addEventListener('click', () => k.aktion());
    return a;
  }
  const b = el('button', k.art === 'neben' ? 'uz-neben' : k.art === 'leise' ? 'uz-leise-knopf' : '', k.text);
  b.type = 'button';
  if (k.deaktiviert) b.disabled = true;
  b.addEventListener('click', () => { if (!b.disabled) k.aktion?.(b); });
  return b;
}
