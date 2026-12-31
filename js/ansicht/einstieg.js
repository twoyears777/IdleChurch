// ANSICHT: Einstieg für neue Spieler (ab 1.35.0, Wunsch Lukas 31.12.2026). Sprechblase unten über der Leiste + Zeiger auf das
// Ziel des Schritts (.einstieg-ziel, leuchtet und pulsiert). Beim Wechsel des Schritts scrollt die Welt weich zum Ziel.
// Keine eigenen Texte (TEXTE.einstieg), Aussehen design/elemente-17w-einstieg.css. Welcher Schritt dran ist: js/logik/einstieg.js.
import { TEXTE } from '../inhalte/texte.js';
import { el } from './dom.js';

const ZIEL = 'einstieg-ziel';

function bewegungAus() {
  return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Liegt das Element sichtbar im Bild (zwischen Kopf und Leiste)?
function imBild(e) {
  const r = e.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const h = globalThis.innerHeight || 0;
  return r.top >= h * 0.18 && r.bottom <= h * 0.78;
}

export function einstiegEinrichten() {
  let blase = null, text = null, knopf = null;
  let schrittVorher = null, zielVorher = null, beiKnopf = null;

  function bauen() {
    blase = el('div', 'einstieg-blase');
    blase.setAttribute('role', 'status');
    blase.setAttribute('aria-label', TEXTE.einstieg.label);
    text = el('p', 'einstieg-text');
    knopf = el('button', 'einstieg-knopf');
    knopf.type = 'button';
    knopf.textContent = TEXTE.einstieg.knopfZiel;
    knopf.addEventListener('click', () => beiKnopf?.());
    blase.append(text, knopf);
    document.body.appendChild(blase);
  }

  function zielSetzen(ziel) {
    if (zielVorher && zielVorher !== ziel) {
      zielVorher.classList.remove(ZIEL);
      zielVorher.querySelector(':scope > .einstieg-finger')?.remove();
    }
    if (ziel && !ziel.classList.contains(ZIEL)) ziel.classList.add(ZIEL);
    if (ziel && !ziel.querySelector(':scope > .einstieg-finger')) {
      const f = el('span', 'einstieg-finger');
      f.setAttribute('aria-hidden', 'true');
      ziel.appendChild(f);
    }
    zielVorher = ziel || null;
  }

  return {
    // stand = { schritt, text, ziel (Element oder null), mitKnopf, ohneQuests, beiKnopf } oder null (keine Anleitung)
    zeigen(stand) {
      const an = !!stand?.schritt;
      document.body.classList.toggle('einstieg-laeuft', an);
      document.body.classList.toggle('einstieg-ohne-quests', an && !!stand.ohneQuests);
      if (!an) {
        zielSetzen(null);
        if (blase) { blase.remove(); blase = null; }
        schrittVorher = null;
        return;
      }
      if (!blase) bauen();
      beiKnopf = stand.beiKnopf || null;
      if (text.textContent !== stand.text) text.textContent = stand.text;
      knopf.hidden = !stand.mitKnopf;
      zielSetzen(stand.ziel);
      if (stand.schritt !== schrittVorher) {
        schrittVorher = stand.schritt;
        blase.classList.remove('neu');
        void blase.offsetWidth; // Animation neu starten
        blase.classList.add('neu');
        if (stand.ziel && !imBild(stand.ziel)) {
          try { stand.ziel.scrollIntoView({ block: 'center', behavior: bewegungAus() ? 'auto' : 'smooth' }); } catch { /* alter Browser */ }
        }
      }
    },
  };
}
