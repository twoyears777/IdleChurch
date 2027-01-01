// ANSICHT: Karten-Sammlung (ab 0.37.0 Sammelalbum): Reiter, Sortieren, Filtern. Bausteine in album.js.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../../inhalte/mitarbeiter/index.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ministryKarteFrei, karteVerbesserbar, mitarbeiterVerbesserbar } from '../../logik/spiel.js';
import { imTopf } from '../../logik/events.js';
import { charakterImLauf } from '../../logik/charakterauswahl.js'; // ab 0.38.0
import { esc } from '../format.js';
import { ansichtLaden, ansichtSpeichern, SORTIERUNGEN, charakterAufFeld, albumStand, albumGruppen, albumListe } from '../../logik/sammlung.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { albumKachel, albumKopf, albumReiter, gruppeKopf, sammlerOffen, sammlerZiel } from './album.js';
import { Z } from './zustand.js';
import { ministryAn } from '../../logik/schalter.js'; // ab 1.12.0
import { raetselAn, RAETSEL_MINISTRY } from '../../logik/raetsel.js'; // ab 1.12.0
import { ichbinPhase } from '../../logik/ichbin.js'; // ab 1.41.0: Rainbow-Karte
import { ichbinBannerHtml } from './ichbin.js';
import { raetselBannerHtml } from './raetsel.js'; // ab 1.12.0

// bereich (ab 0.21.0, Wunsch Lukas): 'ministry' = nur Ministry-Karten, 'charakter' = nur Charakter-Karten, sonst beide
// ab 0.37.0: ohne Bereich öffnet der Reiter Ministries
export function sammlungOeffnen(ebene, zustand, aktionen, bereich = null) {
  Z.sortierenOffen = false;
  fenster(ebene, 'sammlung', bereich === 'charakter' ? 'charakter' : 'ministry', '', aktionen);
  kartenAktualisieren(zustand);
}

export function sammlungAnsichtAendern(neu) {
  Z.sammlungAnsicht = neu;
  Z.sortierenOffen = false;
  ansichtSpeichern(neu);
  if (Z.letzterZustand) kartenAktualisieren(Z.letzterZustand);
}

// Werkzeugleiste (ab 1.39.0 eine Zeile, Entwurf B): Sortier-Knopf klappt die Auswahl auf (Z.sortierenOffen), rechts die Filter
// „Aktuell live“ und „Fehlende“. In der Auswahl dreht nochmal Antippen die Richtung um. „Verbesserbar“ steckt im grünen Knopf (bereitKnopf).
function sortierLeiste(ansicht) {
  const T = TEXTE.sammlung;
  const pfeil = `<i class="sort-pfeil">${ansicht.richtung === 'ab' ? SYMBOLE.sortierenAb : SYMBOLE.sortierenAuf}</i>`;
  const jetzt = `${T.sortierung[ansicht.sortierung]}, ${T.richtung[ansicht.richtung]}`;
  const auswahl = !Z.sortierenOffen ? '' : `<div class="album-sortierung" role="group" aria-label="${esc(T.sortieren)}">${SORTIERUNGEN.map((s) => {
    const aktiv = ansicht.sortierung === s;
    return `<button class="al-knopf ${aktiv ? 'an' : ''}" data-sortieren="${s}" aria-pressed="${aktiv}" aria-label="${esc(aktiv ? jetzt : T.sortierung[s])}">${esc(T.sortierung[s])}${aktiv ? pfeil : ''}</button>`;
  }).join('')}</div>`;
  const live = ansicht.filter.live;
  const fehlende = !ansicht.filter.ohneFehlende; // ab 0.38.0 (Wunsch Lukas): Haken „Fehlende“ = Karten, die man nicht hat, zeigen
  return `<div class="album-leiste"><button class="al-knopf an" data-sortieren-auf aria-expanded="${!!Z.sortierenOffen}" aria-label="${esc(`${T.sortieren}: ${jetzt}`)}">${esc(T.sortierung[ansicht.sortierung])}${pfeil}</button>
    <span class="al-luft"></span>
    <button class="al-knopf ${live ? 'an' : ''}" data-filter="live" aria-pressed="${live}">${esc(T.filter.live)}</button>
    <button class="al-knopf ${fehlende ? 'an' : ''}" data-filter="ohneFehlende" role="checkbox" aria-checked="${fehlende}" aria-label="${esc(T.filter.fehlende)}"><i class="al-kasten" aria-hidden="true"></i>${esc(T.filter.fehlendeKurz)}</button></div>${auswahl}`;
}

// Grüner Knopf „3 Karten können aufsteigen“ = Filter „Verbesserbar“ an/aus (ab 0.37.0)
function bereitKnopf(ansicht, bereit) {
  const T = TEXTE.sammlung;
  const an = ansicht.filter.verbesserbar;
  if (!an && !bereit) return '';
  return `<button class="album-bereit ${an ? 'an' : ''}" data-filter="verbesserbar" aria-pressed="${an}">
    <span class="ab-symbol">${SYMBOLE.verbesserbar}</span>${esc(an ? T.bereitAlle : T.bereitKnopf(bereit))}</button>`;
}

// Alle Karten eines Bereichs als Album-Einträge (gefundene und fehlende)
function eintraegeFuer(zustand, bereich) {
  if (bereich === 'ministry') {
    // ab 1.12.0: Ministries hinter einem Schalter (Jüngerschaftsschule) nur mit Schalter
    return MINISTRIES.filter(ministryAn).map((m, i) => {
      const frei = ministryKarteFrei(zustand, m.id);
      return { art: 'ministry', id: m.id, name: m.name, nr: i + 1, seltenheit: m.seltenheit || 'gewoehnlich', frei,
        level: zustand.dauerhaft.karten[m.id]?.level || 1, bereit: frei && karteVerbesserbar(zustand, m) };
    });
  }
  // Event-Charaktere (z. B. Hirte), die man nicht hat und deren Event nicht läuft, erscheinen nicht als Lücke
  // (gerade nicht zu bekommen – Vorschlag Claude)
  return ALLE_CHARAKTERE.map((ma, i) => {
    const frei = !!zustand.dauerhaft.mitarbeiter[ma.id];
    if (!frei && !imTopf(ma)) return null;
    return { art: 'charakter', id: ma.id, name: ma.name, nr: i + 1, seltenheit: ma.seltenheit || 'gewoehnlich', frei, ma, ministry: ma.ministry,
      level: zustand.dauerhaft.mitarbeiter[ma.id]?.level || 1, bereit: frei && mitarbeiterVerbesserbar(zustand, ma.id) };
  }).filter(Boolean);
}

// Sammelalbum (ab 0.37.0): ein Bereich (Reiter Ministries | Charaktere), immer offen.
// ab 0.38.0: Haken „Fehlende“ (Filter ohneFehlende) und zuklappbare Seltenheits-Gruppen (nur bei Sortierung Seltenheit).
// Ohne Filter erscheinen auch fehlende Karten (Schattenriss) – ändert die Regel aus 0.10.0 „fehlende Karten gar nicht zeigen“
// (Vorschlag Claude: die Lücken machen Lust aufs Vervollständigen). Mit Filter nur gefundene Karten.
export function sammlungHtml(zustand) {
  const T = TEXTE.sammlung;
  if (!Z.sammlungAnsicht) Z.sammlungAnsicht = ansichtLaden();
  const a = Z.sammlungAnsicht;
  const bereich = Z.offen?.daten === 'charakter' ? 'charakter' : 'ministry';
  const aktiveIds = zustand.lauf.plaetze || []; // ab 0.19.2: Filter „Aktuell live“
  const alle = { ministry: eintraegeFuer(zustand, 'ministry'), charakter: eintraegeFuer(zustand, 'charakter') };
  const zaehler = { ministry: T.anzahl(albumStand(alle.ministry).frei, alle.ministry.length),
    charakter: T.anzahl(albumStand(alle.charakter).frei, alle.charakter.length) };
  const eintraege = alle[bereich];
  const stand = albumStand(eintraege);
  const gefiltert = a.filter.verbesserbar || a.filter.live || a.filter.ohneFehlende;
  const sichtbar = !gefiltert ? eintraege : eintraege
    .filter((e) => e.frei)
    .filter((e) => !a.filter.verbesserbar || e.bereit)
    .filter((e) => !a.filter.live || (bereich === 'ministry' ? aktiveIds.includes(e.id) : charakterAufFeld(e.ma, aktiveIds) && charakterImLauf(zustand, e.id))); // ab 0.38.0: nur gewählte
  // ab 1.39.0: Jünger-Rätsel direkt neben der Karte seiner Ministry (nur nach Seltenheit sortiert, Gruppe offen), sonst unter den Karten
  const raetsel = bereich === 'ministry' && raetselAn();
  let raetselGezeigt = false;
  const kachel = (e) => {
    const html = albumKachel(zustand, e);
    if (!raetsel || e.id !== RAETSEL_MINISTRY || a.sortierung !== 'seltenheit') return html;
    raetselGezeigt = true;
    return html + raetselBannerHtml(zustand);
  };
  let inhalt;
  if (!sichtbar.length) inhalt = `<p class="album-leer">${esc(T.leer)}</p>`;
  else if (a.sortierung === 'seltenheit') {
    // Zähler der Gruppen immer aus allen Karten des Bereichs, Kacheln nur die sichtbaren
    const zeigen = new Set(sichtbar);
    const zu = a.gruppenZu?.[bereich] || [];
    inhalt = albumGruppen(eintraege, a.richtung)
      .map((g) => ({ g, liste: g.eintraege.filter((e) => zeigen.has(e)) }))
      .filter((x) => x.liste.length)
      .map(({ g, liste }) => zu.includes(g.seltenheit) ? gruppeKopf(g, true)
        : `${gruppeKopf(g, false)}<div class="album-raster">${liste.map(kachel).join('')}</div>`).join('');
  } else {
    inhalt = `<div class="album-raster">${albumListe(sichtbar, a.sortierung, a.richtung).map(kachel).join('')}</div>`;
  }
  // ab 1.41.0: „ICH BIN“ über den Charakteren, ohne die drei Legendären nur als „???“ darunter
  const ichbin = bereich === 'charakter' && !gefiltert ? ichbinBannerHtml(zustand) : '';
  const ichbinUnten = ichbinPhase(zustand) === 'verborgen';
  const belohnung = sammlerOffen(zustand); // etwas abzuholen: Sammler-Ziel oben statt unten
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.karten} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${albumReiter(bereich, zaehler)}
    ${belohnung ? sammlerZiel(zustand) : ''}
    ${bereitKnopf(a, stand.bereit)}
    ${sortierLeiste(a)}
    ${ichbinUnten ? '' : ichbin}
    <div class="album" data-bereich="${bereich}">${inhalt}</div>
    ${ichbinUnten ? ichbin : ''}
    ${raetsel && !raetselGezeigt ? raetselBannerHtml(zustand) : ''}
    ${albumKopf(stand, belohnung ? '' : sammlerZiel(zustand))}`;
}

// Reiter wechseln (ab 0.37.0): bleibt dasselbe Fenster, nur der Bereich ändert sich
export function sammlungReiterWaehlen(bereich) {
  if (!Z.offen || Z.offen.art !== 'sammlung' || (bereich !== 'ministry' && bereich !== 'charakter')) return;
  Z.offen.daten = bereich;
  Z.offen.blatt.scrollTop = 0;
  if (Z.letzterZustand) kartenAktualisieren(Z.letzterZustand);
}
