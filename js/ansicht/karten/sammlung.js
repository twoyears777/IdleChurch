// ANSICHT: Karten-Sammlung: Sortieren, Filtern, Auf-/Zuklappen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../../inhalte/mitarbeiter/index.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ministryKarteFrei, karteVerbesserbar, mitarbeiterVerbesserbar } from '../../logik/spiel.js';
import { esc } from '../format.js';
import { ansichtLaden, ansichtSpeichern, kartenSortieren, SORTIERUNGEN, FILTER, charakterAufFeld } from '../../logik/sammlung.js';
import { sammlungTitel } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { charakterMini, ministryMini } from './minikarten.js';
import { Z } from './zustand.js';

// bereich (ab 0.21.0, Wunsch Lukas): 'ministry' = nur Ministry-Karten, 'charakter' = nur Charakter-Karten, sonst beide
export function sammlungOeffnen(ebene, zustand, aktionen, bereich = null) {
  fenster(ebene, 'sammlung', bereich === 'ministry' || bereich === 'charakter' ? bereich : null, '', aktionen);
  kartenAktualisieren(zustand);
}

export function sammlungAnsichtAendern(neu) {
  Z.sammlungAnsicht = neu;
  ansichtSpeichern(neu);
  if (Z.letzterZustand) kartenAktualisieren(Z.letzterZustand);
}

// Sortier-Knöpfe (ab 0.10.0-8): aktiver Knopf mit Pfeil; nochmal antippen dreht die Richtung um
function sortierLeiste(ansicht) {
  const T = TEXTE.sammlung;
  const knoepfe = SORTIERUNGEN.map((s) => {
    const aktiv = ansicht.sortierung === s;
    const pfeil = aktiv ? `<i class="sort-pfeil">${ansicht.richtung === 'ab' ? SYMBOLE.sortierenAb : SYMBOLE.sortierenAuf}</i>` : '';
    const label = aktiv ? `${T.sortierung[s]}, ${T.richtung[ansicht.richtung]}` : T.sortierung[s];
    return `<button class="sort-knopf ${aktiv ? 'aktiv' : ''}" data-sortieren="${s}" aria-pressed="${aktiv}" aria-label="${esc(label)}">${esc(T.sortierung[s])}${pfeil}</button>`;
  }).join('');
  // Filter (ab 0.19.2): einzeln an/aus, aktiv gelb wie die Sortierung
  const filter = FILTER.map((f) => {
    const an = ansicht.filter[f];
    return `<button class="sort-knopf ${an ? 'aktiv' : ''}" data-filter="${f}" aria-pressed="${an}">${esc(T.filter[f])}</button>`;
  }).join('');
  return `<div class="sortier-leiste"><span class="sort-titel">${esc(T.sortieren)}</span>${knoepfe}</div>
    <div class="sortier-leiste"><span class="sort-titel">${esc(T.filtern)}</span>${filter}</div>`;
}

// Eine Kategorie: Überschrift zum Auf-/Zuklappen, darunter die sortierten Karten
function kategorieHtml(kategorie, titel, zaehler, kartenHtml, zu) {
  const T = TEXTE.sammlung;
  return `<button class="sammlung-kopf klapp-kopf ${zu ? 'zu' : ''}" data-klappen="${kategorie}" aria-expanded="${!zu}" aria-label="${esc(`${titel}, ${zu ? T.aufklappen : T.zuklappen}`)}">
      <span class="kopf-titel"><i class="klapp-pfeil">${zu ? SYMBOLE.zugeklappt : SYMBOLE.aufgeklappt}</i>${esc(titel)}</span><span class="zaehler">${esc(zaehler)}</span></button>
    <div class="raster" ${zu ? 'hidden' : ''}>${kartenHtml}</div>`;
}

export function sammlungHtml(zustand) {
  const T = TEXTE.sammlung;
  if (!Z.sammlungAnsicht) Z.sammlungAnsicht = ansichtLaden();
  const a = Z.sammlungAnsicht;
  const aktiveIds = zustand.lauf.plaetze || []; // ab 0.19.2: Filter „Aktuell live“
  // Karten, die man noch nicht hat, erscheinen gar nicht (ab 0.10.0); der Zähler zeigt weiter frei/gesamt
  const ministries = kartenSortieren(MINISTRIES
    .map((m, i) => ({ m, nr: i + 1, level: zustand.dauerhaft.karten[m.id]?.level || 1, seltenheit: m.seltenheit }))
    .filter((e) => ministryKarteFrei(zustand, e.m.id))
    .filter((e) => !a.filter.verbesserbar || karteVerbesserbar(zustand, e.m))
    .filter((e) => !a.filter.live || aktiveIds.includes(e.m.id)), a.sortierung, a.richtung);
  const leute = kartenSortieren(ALLE_CHARAKTERE
    .map((ma, i) => ({ ma, nr: i + 1, level: zustand.dauerhaft.mitarbeiter[ma.id]?.level || 1, seltenheit: ma.seltenheit }))
    .filter((e) => zustand.dauerhaft.mitarbeiter[e.ma.id])
    .filter((e) => !a.filter.verbesserbar || mitarbeiterVerbesserbar(zustand, e.ma.id))
    .filter((e) => !a.filter.live || charakterAufFeld(e.ma, aktiveIds)), a.sortierung, a.richtung);
  const mKarten = ministries.map((e) => ministryMini(zustand, e.m)).join('');
  const cKarten = leute.map((e) => charakterMini(zustand, e.ma)).join('');
  // ab 0.21.0: aus dem Knopf „Ministries“ bzw. „Charaktere“ nur der eine Bereich (immer offen, Anzahl unter dem Titel)
  const bereich = Z.offen?.daten === 'ministry' || Z.offen?.daten === 'charakter' ? Z.offen.daten : null;
  if (bereich) {
    const ministry = bereich === 'ministry';
    return `
    <div class="karte-kopf"><h2 class="karte-titel">${ministry ? SYMBOLE.ministries : SYMBOLE.charaktere} ${esc(sammlungTitel(bereich))}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter">${esc(ministry ? T.anzahl(ministries.length, MINISTRIES.length) : T.anzahl(leute.length, ALLE_CHARAKTERE.length))}</div>
    ${sortierLeiste(a)}
    <div class="raster">${ministry ? mKarten : cKarten}</div>`;
  }
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.karten} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${sortierLeiste(a)}
    ${kategorieHtml('ministry', T.ministryKarten, T.anzahl(ministries.length, MINISTRIES.length), mKarten, a.zu.ministry)}
    ${kategorieHtml('charakter', T.charakterKarten, T.anzahl(leute.length, ALLE_CHARAKTERE.length), cKarten, a.zu.charakter)}`;
}
