// DESIGN (ab 0.40.3, Kompatibilitäts-Check): Listen für den Ersatz älterer Browser (js/ansicht/kompat.js).
// Keine Texte, keine Spielwerte.

// Elemente mit container-type (Kartengröße für die Einheit cqw). Ohne Container-Einheiten (iOS < 16, Chrome < 105)
// bekommen sie die Variable --cqw = 1 % ihrer Innenbreite; die CSS-Regeln rechnen mit calc(x * var(--cqw, 1cqw)).
export const CQW_CONTAINER = '.tcg-karte.mit-rahmen, .sammel-karte.tcg-mini.mit-rahmen, .ak-bild';

// :has()-Regeln: [Element, Inhalt]. Ohne :has() (iOS < 15.4, Chrome < 105) bekommt das Element .has-ersatz, solange der
// Inhalt darin steckt (design/elemente-18-kompat.css).
export const HAS_ERSATZ = [
  ['.selten-episch', ':scope > .tcg-fullart img.asset'],
  ['.selten-legendaer', ':scope > .tcg-fullart img.asset'], // ab 0.53.0
  ['.gratis-abzeichen', 'img'],
  ['.tf-balken', 'img.tf-rahmen'],
  ['.sk-zelle', '[data-gross-art]'],
  ['.pass-raute', 'img.asset'],
  ['.pass-stufe', ':scope > img.pass-feld-bild'],
  ['.tf-tafel', ':scope > img.tf-hintergrund'],
  ['.streifen-unten', '#ebene > .blatt:not([data-pass="rase2"], [data-art="heiligenacht"])'], // ab 1.39.0 (Streifen gibt es erst ab iOS 26, der Ersatz ist nur der Vollständigkeit halber da)
];
