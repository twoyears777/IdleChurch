// ANSICHT: Rangliste und Profil-Karte anderer Spieler.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { zahl, esc } from '../format.js';
import { profilZustand } from '../../logik/spielerprofil.js';
import { zurueckKnopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { kleineKarteHtml } from './minikarten.js';
import { ASSETS, bild } from '../../../design/assets.js'; // ab 0.64.0: Feder am Vogelbuch-Knopf
import { VOGEL_ANZAHL } from '../../logik/voegel.js';
import { koopListeHtml } from '../koop.js'; // ab 0.89.1: Tab „Koop“

// Rangliste (ab 0.12.0, Wunsch Lukas): nur Name und Prestige.
// daten = { status: 'laedt' | 'fehler' | 'fertig', liste: [{ platz, spitzname, prestige, ich }], hatName }
// Die Liste kommt später aus dem Netz; main.js ändert daten und ruft kartenAktualisieren.
export function ranglisteOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'rangliste', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// ab 0.89.1 (Wunsch Lukas): Tabs Prestige | Koop – nur mit Schalter multiplayer (daten.koopAn).
// daten.reiter = 'prestige' | 'koop', daten.koop = { status, liste } (erst beim Antippen geladen)
function reiterHtml(aktiv) {
  const R = TEXTE.rangliste.reiter;
  return `<div class="album-reiter" role="tablist">${['prestige', 'koop'].map((r) => {
    const an = r === aktiv;
    return `<button class="ar-knopf ${an ? 'aktiv' : ''}" role="tab" aria-selected="${an}" data-rangliste-reiter="${r}">
      <span class="ar-symbol">${r === 'koop' ? SYMBOLE.koop : SYMBOLE.prestige}</span>${esc(R[r])}</button>`;
  }).join('')}</div>`;
}

export function ranglisteHtml(daten) {
  const T = TEXTE.rangliste;
  const koop = daten.koopAn && daten.reiter === 'koop';
  let inhalt;
  if (koop) inhalt = koopListeHtml(daten.koop);
  else if (daten.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(T.laedt)}</p>`;
  else if (daten.status === 'fehler') inhalt = `<p class="rangliste-hinweis">${esc(T.fehler)}</p>`;
  else if (!daten.liste.length) inhalt = `<p class="rangliste-hinweis">${esc(T.leer)}</p>`;
  else {
    let vorher = 0;
    inhalt = `<div class="rangliste-kopf"><span>${esc(T.name)}</span><span>${esc(T.prestige)}</span></div>
      <ol class="rangliste-liste">${daten.liste.map((e, i) => {
        const luecke = i > 0 && e.ich && e.platz > vorher + 1 ? ' luecke' : ''; // eigener Platz weiter unten
        vorher = e.platz;
        return `<li class="zeile rang-zeile${e.ich ? ' ich' : ''}${e.platz <= 3 ? ' oben' + e.platz : ''}${luecke}" data-profil="${esc(e.spitzname)}">
          <span class="rang-platz">${esc(T.platz(e.platz))}</span>
          <div class="z-text"><b>${esc(e.ich ? T.du(e.spitzname) : e.spitzname)}</b></div>
          <span class="sz-wert">${SYMBOLE.prestige} ${zahl(e.prestige)}</span><span class="rang-weiter" aria-hidden="true">${SYMBOLE.weiter}</span></li>`;
      }).join('')}</ol>`;
  }
  const ohneName = daten.hatName ? '' : `<div class="zeile rang-ohne-name"><div class="z-text"><b>${esc(T.ohneName)}</b></div></div>
    <button class="segen-knopf breit-knopf" data-zu-einstellungen>${esc(T.zuEinstellungen)}</button>`;
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.rangliste} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${daten.koopAn ? reiterHtml(koop ? 'koop' : 'prestige') : ''}
    ${ohneName}
    ${inhalt}`;
}

// Profil-Karte (ab 0.34.0, Wunsch Lukas): Spieler in der Rangliste antippen (auch sich selbst). Kompakt:
// Platz, drei Statistiken, die besten Karten klein und nicht antippbar. Aufbereitung in js/logik/spielerprofil.js.
// daten = { name, ich, status: 'laedt' | 'fehler' | 'fertig', profil, gestalten (ab 0.82.0: Knopf „Karte gestalten“) } – main.js ändert daten und ruft kartenAktualisieren.
export function profilOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'profil', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

export function profilHtml(daten) {
  const T = TEXTE.profil;
  const p = daten.profil;
  let inhalt;
  if (daten.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(T.laedt)}</p>`;
  else if (daten.status === 'fehler' || !p) inhalt = `<p class="rangliste-hinweis">${esc(T.fehler)}</p>`;
  else {
    const fremd = profilZustand(p); // nur die gezeigten Karten des anderen Spielers, nie der eigene Stand
    const wert = (symbol, n, name) => `<div class="profil-wert"><span class="pw-symbol">${symbol}</span><b>${zahl(n)}</b><small>${esc(name)}</small></div>`;
    const karten = p.beste.length
      ? `<div class="profil-karten" data-anzahl="${p.beste.length}">${p.beste.map((k) => `<div class="profil-karte">${kleineKarteHtml(fremd, k.art, k.id)}<b class="pk-level">${esc(TEXTE.sammlung.level(k.level))}</b></div>`).join('')}</div>`
      : `<p class="rangliste-hinweis">${esc(T.keineKarten)}</p>`;
    // ab 0.52.4 (Wunsch Lukas): geschenktes Abzeichen (z. B. „67“) als Schmuck auf der Karte, jedes Zeichen einzeln animiert
    const abzeichen = p.abzeichen && T.abzeichen[p.abzeichen]
      ? `<div class="profil-abzeichen" data-abzeichen="${esc(p.abzeichen)}" aria-label="${esc(T.abzeichen[p.abzeichen])}">${[...T.abzeichen[p.abzeichen]].map((z, i) => `<span style="--nr:${i}">${esc(z)}</span>`).join('')}<i aria-hidden="true">${SYMBOLE.funkeln}</i><i aria-hidden="true">${SYMBOLE.funkeln}</i></div>`
      : '';
    // ab 0.81.0 (Wunsch Lukas): gestaltete Karte – Hintergrund (data-hg), Lieblingsvogel oben rechts, „Karte gestalten“ nur bei sich selbst
    const vogel = p.vogel
      ? `<span class="profil-lieblingsvogel" role="img" aria-label="${esc(T.lieblingsvogel + ': ' + (TEXTE.voegel.arten[p.vogel]?.name || ''))}">${bild(ASSETS.vogel(p.vogel), '', 'plv-bild')}</span>`
      : '';
    const gestalten = daten.ich && daten.gestalten
      ? `<button class="profil-gestalten" data-profil-gestalten>${esc(T.gestalten)}</button>`
      : '';
    inhalt = `<div class="profil-flaeche${p.hintergrund ? ' mit-hg' : ''}${p.vogel ? ' mit-vogel' : ''}"${p.hintergrund ? ` data-hg="${esc(p.hintergrund)}"` : ''}>${vogel}
      <p class="profil-platz">${esc(daten.ich ? T.platzDu(p.platz) : T.platz(p.platz))}</p>
      ${abzeichen}<div class="profil-werte">${wert(SYMBOLE.prestige, p.prestige, T.prestige)}${wert(SYMBOLE.ministries, p.stufen, T.stufen)}${wert(SYMBOLE.charaktere, p.charaktere, T.charaktere)}</div>
      <h3 class="profil-titel">${esc(p.lieblinge ? T.lieblingskarten : T.besteKarten)}</h3>
      ${karten}</div>
      <button class="profil-vogelbuch" data-profil-vogelbuch>${bild(ASSETS.vogelbuch.feder, '', 'pv-feder')}<span>${esc(T.vogelbuch)}</span><b>${esc(T.vogelbuchStand(p.voegel.length, VOGEL_ANZAHL))}</b></button>
      ${gestalten}`;
  }
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.rangliste} ${esc(p?.name || daten.name)}</h2>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${inhalt}`;
}
