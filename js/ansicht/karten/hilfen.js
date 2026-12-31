// ANSICHT: Gemeinsame Bausteine der Karten-Fenster (Werte-Tabelle, Kopf, Zurück-Knopf, Rahmen, Abzeichen).
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { eventTexte } from '../eventtexte.js'; // ab 0.66.0
import { kartenRahmen, kartenRahmenErsatz, KARTEN_RAHMEN_EIGEN, SYMBOLE } from '../../../design/aussehen.js';
import { eventVonCharakter } from '../../logik/events.js';
import { esc } from '../format.js';
import { Z } from './zustand.js';

// Abzeichen der Event-Charaktere (ab 0.24.0): Text aus texte.js → events.<id>.abzeichen, sonst leer
export function eventAbzeichen(ma) {
  const e = eventVonCharakter(ma);
  return e?.abzeichen ? eventTexte(e)?.abzeichen || '' : '';
}

// Knopf oben links, nur wenn die Karte aus einem anderen Fenster geöffnet wurde
export function zurueckKnopf() {
  const ziel = Z.offen && Z.offen.verlauf[Z.offen.verlauf.length - 1];
  if (!ziel) return '';
  const name = ziel.art === 'sammlung' ? sammlungTitel(ziel.daten)
    : ziel.art === 'spenden' ? TEXTE.spendenUebersicht.titel
      : ziel.art === 'erfolge' ? TEXTE.erfolge.titel
        : ziel.art === 'rangliste' ? TEXTE.rangliste.titel : ziel.daten.name;
  return `<button class="zurueck" data-zurueck>${SYMBOLE.zurueck} ${esc(TEXTE.navigation.zurueckZu(name))}</button>`;
}

function sammlungTitel(bereich) {
  const T = TEXTE.sammlung;
  return bereich === 'ministry' ? T.ministryKarten : bereich === 'charakter' ? T.charakterKarten : T.titel;
}

// Kleines Abzeichen in der Ecke: genug Karten fürs nächste Level
export function abzeichen() {
  return `<span class="sk-abzeichen" role="img" aria-label="${esc(TEXTE.sammlung.verbesserbar)}">${SYMBOLE.verbesserbar}</span>`;
}

// Bild-Rahmen (falls es für Art und Stufe einen gibt): Klasse und Stil für die Karte
export function rahmenAttr(rahmenArt, stufe, id = null) {
  const rahmen = rahmenArt ? kartenRahmen(rahmenArt, stufe, id) : null;
  // ab 0.13.0 als CSS-Variable --rahmen-bild (Bild auf ::before, Maske des Level-Rahmens auf ::after).
  // Absolute Adresse, sonst würde die Variable den Pfad relativ zur CSS-Datei auflösen.
  if (!rahmen) return { klasse: '', stil: '' };
  const adresse = new URL(rahmen, document.baseURI).href;
  // ab 0.20.0: geliehener Rahmen (Ultra Selten, bis der Canva-Rahmen da ist) bekommt .rahmen-ersatz zum Umfärben
  const ersatz = kartenRahmenErsatz(rahmenArt, stufe) ? ' rahmen-ersatz' : '';
  const eigen = rahmenArt === 'charakter' && KARTEN_RAHMEN_EIGEN[id] ? ` rahmen-eigen rahmen-${KARTEN_RAHMEN_EIGEN[id]}` : ''; // ab 0.83.0 (Kalle)
  return { klasse: ' mit-rahmen' + ersatz + eigen, stil: `;--rahmen-bild:url('${esc(adresse)}')` };
}

// Werte-Tabelle auf den Karten (ab 0.18.0, Wunsch Lukas): Bezeichnung links, Wert rechts, immer gleiche Zeilen
// je Kartenart. zeilen = [[Bezeichnung (Text), Wert (HTML)], …]. Aussehen in design/elemente.css (.tcg-tabelle).
export function tabelle(zeilen) {
  return `<div class="tcg-tabelle" role="table">${zeilen.map(([name, wert]) =>
    `<div class="tt-zeile" role="row"><span class="tt-name" role="cell">${esc(name)}</span><span class="tt-wert" role="cell">${wert}</span></div>`).join('')}</div>`;
}

// titelHtml (ab 1.38.0): Titel in derselben Leiste wie „zurück“ und „schließen“ (Rätsel, Himmelfahrt hatten zwei Leisten)
export function blattKopf(schliessenText, titelHtml = '') {
  return `<div class="${titelHtml ? 'karte-kopf' : 'blatt-kopf'}">${zurueckKnopf()}${titelHtml}<button class="schliessen" aria-label="${esc(schliessenText)}">${SYMBOLE.schliessen}</button></div>`;
}
