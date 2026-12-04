// ANSICHT (ab 0.40.3, Kompatibilitäts-Check): Ersatz für ältere Browser. Ohne Texte, Farben oder Spielwerte.
// Moderne Browser (iOS ab 16, Chrome ab 105) machen hier nichts – nur ältere bekommen den Ersatz:
//  • Container-Einheiten (cqw, iOS < 16 / Chrome < 105): Karten-Schriften waren dort viel zu groß oder fehlten.
//    Jeder Karten-Container bekommt --cqw = 1 % seiner Innenbreite (ResizeObserver); das CSS rechnet mit
//    calc(x * var(--cqw, 1cqw)) – moderne Browser nehmen den Ersatzwert 1cqw.
//  • :has() (iOS < 15.4 / Chrome < 105): Klassen .kein-has (an <html>) und .has-ersatz, Regeln in
//    design/elemente-18-kompat.css, Listen in design/kompat.js.
import { CQW_CONTAINER, HAS_ERSATZ } from '../../design/kompat.js';

function kann(...test) {
  try { return !!globalThis.CSS?.supports?.(...test); } catch { return false; }
}

export function kompatibilitaetEinrichten(wurzel = document.body) {
  const ohneCqw = !kann('width', '1cqw');
  const ohneHas = !kann('selector(:has(*))');
  if ((!ohneCqw && !ohneHas) || !wurzel || typeof MutationObserver !== 'function') return null;
  if (ohneHas) document.documentElement.classList.add('kein-has');

  const groesse = ohneCqw && typeof ResizeObserver === 'function'
    ? new ResizeObserver((eintraege) => {
      for (const e of eintraege) e.target.style.setProperty('--cqw', `${e.contentRect.width / 100}px`);
    })
    : null;
  const passend = (knoten, sel) => [...(knoten.matches(sel) ? [knoten] : []), ...knoten.querySelectorAll(sel)];

  function pruefen() {
    if (groesse) for (const el of wurzel.querySelectorAll(CQW_CONTAINER)) groesse.observe(el); // doppelt beobachten ist ohne Wirkung
    if (ohneHas) {
      for (const [sel, inhalt] of HAS_ERSATZ) {
        for (const el of wurzel.querySelectorAll(sel)) {
          const hat = !!el.querySelector(inhalt);
          if (el.classList.contains('has-ersatz') !== hat) el.classList.toggle('has-ersatz', hat);
        }
      }
    }
  }

  pruefen();
  // Nur wenn Elemente dazukommen/wegfallen oder Klassen wechseln – reine Text-Änderungen (Zahlen, 30× pro Sekunde) nicht
  const beobachter = new MutationObserver((eintraege) => {
    let neu = false;
    for (const e of eintraege) {
      if (e.type === 'attributes') { neu = true; continue; } // eigene .has-ersatz-Wechsel lösen höchstens einen leeren Durchlauf aus
      for (const k of e.addedNodes) if (k.nodeType === 1) neu = true;
      for (const k of e.removedNodes) {
        if (k.nodeType !== 1) continue;
        neu = true; // z. B. fehlendes Bild entfernt → .has-ersatz wieder weg
        if (groesse) for (const el of passend(k, CQW_CONTAINER)) groesse.unobserve(el);
      }
    }
    if (neu) pruefen();
  });
  beobachter.observe(wurzel, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  return beobachter;
}
