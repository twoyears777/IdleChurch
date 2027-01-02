// DESIGN: Rainbow-Karte „ICH BIN“ (ab 1.41.0, Vorschlag Claude). Farben und Maße für das bewegte Band
// (js/ansicht/karten/ichbinband.js), Bilder und Symbole. Aussehen der Karte: design/elemente-17z-ichbin.css.
// Kein Gesicht, sondern: drei Ströme (Gold, Blau, Feuer) ziehen in ein Licht. Darin dreht sich EINE Linie mit drei Schlingen
// (Kleeblatt-Knoten) – drei, und doch eins. Der Regenbogen rundum: Offenbarung 4,3. Vorn das gläserne Meer und ein Mensch.
import { ASSETS } from './assets.js';

export const ICHBIN_BILDER = ASSETS.ichbin;

export const ICHBIN_BAND = {
  breite: 504, hoehe: 857, // Zeichenfläche (kleiner als der Bildschirm: spart Speicher, das Leuchten ist ohnehin weich)
  mitte: { x: 0.5, y: 0.385 }, // wie in werkzeuge/ichbin/bild.py
  bilderProSek: 30,
  // Gold (Vater), Blau (Sohn), Feuer (Geist); winkel = woher der Strom kommt (Grad, 0 = rechts, im Uhrzeigersinn)
  farben: [[255, 206, 96], [92, 168, 255], [255, 104, 58]],
  winkel: [-90, 148, 32],
  knoten: { radius: 0.088, faeden: 5, punkte: 132, dicke: 0.3, drehSek: 16, farbeSek: 11, strich: 1.5, schein: 6, tiefe: 0.45 },
  strom: { faeden: 11, punkte: 20, aussen: 1.02, innen: 0.14, drall: 1.15, breite: 0.5, strich: 1.5, flussSek: 3.4 },
  // Licht in der Mitte: Radius als Anteil der Breite, Verlauf von innen nach außen
  licht: { radius: 0.2, verlauf: [[0, '#fffaf0'], [0.16, 'rgba(255, 250, 240, .75)'], [0.45, 'rgba(255, 240, 220, .2)'], [1, 'rgba(255, 240, 220, 0)']] },
};

// Ankündigung (ab 1.42.0): Ausschnitt aus Lukas' Trailer, danach die verdeckte Karte. karteSek = Schlag im Ton, da kommt die Karte
export const ICHBIN_ANKUENDIGUNG = { karteSek: 7.47, ladenMs: 6000, haengtMs: 2500, pruefenMs: 60, ueberspringenAbMs: 900,
  sperre: { erstMs: 900, ruheMs: 600, hoechstensMs: 2500 } };

export const farbText = (c) => `rgb(${c.map(Math.round).join(',')})`;

// Licht auf dem Marktplatz: drei Flammen in einem Ring, brennt = welche schon leuchten (Farben über CSS)
export const ichbinLichtSvg = `<svg class="ib-licht-bild" viewBox="0 0 60 60" aria-hidden="true">
  <circle class="ib-l-ring" cx="30" cy="30" r="25"/>
  <circle class="ib-l l-jahwe" cx="30" cy="19" r="8"/><circle class="ib-l l-jesus" cx="19.6" cy="37" r="8"/><circle class="ib-l l-geist" cx="40.4" cy="37" r="8"/>
  <circle class="ib-l-kern" cx="30" cy="31" r="9"/></svg>`;
