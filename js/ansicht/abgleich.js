// ANSICHT: offenes Fenster aktualisieren, ohne es neu zu bauen (ab 0.7.0).
// Vorher wurde bei jeder Änderung das ganze Fenster per innerHTML ersetzt: Alle Bilder wurden neu
// erzeugt und neu geladen. Jetzt wird das neue HTML mit dem vorhandenen verglichen und nur geändert,
// was sich wirklich unterscheidet (Text, Attribute). Bilder mit gleicher Adresse bleiben stehen.
// Keine Texte, Farben oder Spielwerte.
import { fehlendeBilderErsetzen } from '../../design/assets.js';

const vorlage = typeof document !== 'undefined' ? document.createElement('template') : null;

function attributeAbgleichen(alt, neu) {
  for (const { name } of [...alt.attributes]) if (!neu.hasAttribute(name)) alt.removeAttribute(name);
  for (const { name, value } of neu.attributes) if (alt.getAttribute(name) !== value) alt.setAttribute(name, value);
  // Knöpfe: disabled ist auch eine Eigenschaft
  if ('disabled' in alt && alt.disabled !== neu.hasAttribute('disabled')) alt.disabled = neu.hasAttribute('disabled');
}

function gleicheArt(a, b) {
  return a.nodeType === b.nodeType && a.nodeName === b.nodeName;
}

function kinderAbgleichen(alt, neu) {
  const neueKinder = [...neu.childNodes];
  let i = 0;
  for (; i < neueKinder.length; i++) {
    const n = neueKinder[i];
    const a = alt.childNodes[i];
    if (!a) { alt.appendChild(n); continue; }
    if (!gleicheArt(a, n)) { alt.replaceChild(n, a); continue; }
    if (a.nodeType === 3 || a.nodeType === 8) {
      if (a.nodeValue !== n.nodeValue) a.nodeValue = n.nodeValue;
      continue;
    }
    // Bild mit anderer Adresse: komplett tauschen (sonst bliebe kurz das alte Bild stehen)
    if (a.nodeName === 'IMG' && a.getAttribute('src') !== n.getAttribute('src')) { alt.replaceChild(n, a); continue; }
    // Eingabefeld für etwas anderes (ab 0.21.0, Konto): tauschen, sonst bliebe die alte Eingabe stehen
    if (a.nodeName === 'INPUT' && (a.getAttribute('name') !== n.getAttribute('name') || a.type !== n.getAttribute('type'))) { alt.replaceChild(n, a); continue; }
    attributeAbgleichen(a, n);
    kinderAbgleichen(a, n);
  }
  while (alt.childNodes.length > neueKinder.length) alt.removeChild(alt.lastChild);
}

// Inhalt von `element` auf `html` bringen. Beim ersten Mal (leer) einfach einsetzen.
export function htmlAbgleichen(element, html) {
  if (!vorlage) { element.innerHTML = html; return; }
  vorlage.innerHTML = html;
  fehlendeBilderErsetzen(vorlage.content); // fehlende Bilder nicht noch einmal anfragen
  if (!element.firstChild) element.append(vorlage.content);
  else kinderAbgleichen(element, vorlage.content);
  vorlage.innerHTML = '';
}
