// ANSICHT: Eigene Profil-Karte gestalten (ab 0.82.0, Wunsch Lukas 10.12.2026): Hintergrund, Lieblingskarten, Lieblingsvogel.
// Öffnet aus der eigenen Profil-Karte (Knopf „Karte gestalten“, nur mit Schalter 'profilkarte'). Logik: js/logik/profilkarte.js.
// Keine eigenen Texte (TEXTE.profil), Farben (design/elemente-17h-profilkarte.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { esc } from '../format.js';
import { PROFILKARTE } from '../../inhalte/profilkarte.js';
import { profilKartePruefen, eigeneKarten, hintergrundFrei } from '../../logik/profilkarte.js';
import { schalterAn } from '../../logik/schalter.js'; // ab 1.0.0
import { buchReihenfolge } from '../../logik/voegel.js';
import { zurueckKnopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { kleineKarteHtml } from './minikarten.js';

// daten = { gespielt: Set der Event-ids, bei denen man mitgespielt hat }
export function profilGestaltenOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'profilgestalten', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

const eventName = (id) => TEXTE.events?.[id]?.titel || id;

export function profilGestaltenHtml(zustand, daten) {
  const T = TEXTE.profil;
  const d = zustand.dauerhaft;
  const pk = profilKartePruefen(d.profilKarte);
  const gespielt = daten?.gespielt || new Set();

  const hg = PROFILKARTE.hintergruende.filter((h) => !h.schalter || schalterAn(h.schalter) || pk.hintergrund === h.id).map((h) => { // ab 1.0.0: hinter Schalter
    const frei = hintergrundFrei(h.id, gespielt);
    const aktiv = pk.hintergrund === h.id;
    const name = T.hintergruende[h.id] || h.id;
    const sonder = T.gesperrtSonder?.[h.id]; // ab 1.0.0: eigene Bedingung (Dreieinigkeit) statt „beim Event mitspielen“
    const label = frei ? (aktiv ? T.gewaehlt(name) : name) : sonder ? `${name} – ${sonder}` : T.gesperrtLabel(name, eventName(h.event));
    return `<button class="pk-hg${aktiv ? ' aktiv' : ''}${frei ? '' : ' gesperrt'}" data-pk-hg="${esc(h.id)}"${h.id ? ` data-hg="${esc(h.id)}"` : ''} aria-pressed="${aktiv}" aria-label="${esc(label)}"${frei ? '' : ' aria-disabled="true"'}>
      <span class="pk-hg-name">${esc(name)}</span>${frei ? '' : `<small><i class="pk-schloss">${SYMBOLE.passSchloss}</i> ${esc(sonder || T.gesperrt(eventName(h.event)))}</small>`}</button>`;
  }).join('');

  const eigene = eigeneKarten(d);
  const karten = eigene.length
    ? `<div class="pk-karten">${eigene.map((k) => {
      const nr = pk.karten.findIndex((w) => w.art === k.art && w.id === k.id) + 1;
      return `<div class="pk-karte${nr ? ' aktiv' : ''}" role="button" tabindex="0" aria-pressed="${nr > 0}" data-pk-karte="${esc(k.art)}:${esc(k.id)}">${kleineKarteHtml(zustand, k.art, k.id)}${nr ? `<b class="pk-nr">${nr}</b>` : ''}</div>`;
    }).join('')}</div>`
    : `<p class="rangliste-hinweis">${esc(T.keineEigenenKarten)}</p>`;

  // nur entdeckte Vögel (nichts verraten), in der Reihenfolge des Vogelbuchs
  const entdeckt = new Set(Array.isArray(d.voegel) ? d.voegel : []);
  const voegel = buchReihenfolge().filter((a) => entdeckt.has(a.id));
  const vogelListe = voegel.length
    ? `<div class="pk-voegel"><button class="pk-vogel kein${pk.vogel ? '' : ' aktiv'}" data-pk-vogel="" aria-pressed="${!pk.vogel}"><span>${esc(T.keinVogel)}</span></button>${voegel.map((a) => {
      const aktiv = pk.vogel === a.id;
      const name = TEXTE.voegel.arten[a.id]?.name || a.id;
      return `<button class="pk-vogel${aktiv ? ' aktiv' : ''}" data-pk-vogel="${esc(a.id)}" aria-pressed="${aktiv}" aria-label="${esc(aktiv ? T.gewaehlt(name) : name)}">${bild(ASSETS.vogel(a.id), '', 'pk-vogel-bild')}<small>${esc(name)}</small></button>`;
    }).join('')}</div>`
    : `<p class="rangliste-hinweis">${esc(T.keineVoegel)}</p>`;

  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.rangliste} ${esc(T.gestalten)}</h2>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <h3 class="profil-titel">${esc(T.hintergrund)}</h3>
    <div class="pk-hintergruende">${hg}</div>
    <h3 class="profil-titel">${esc(T.lieblingskarten)}</h3>
    <p class="pk-hinweis">${esc(T.lieblingskartenHinweis(PROFILKARTE.karten))}</p>
    ${karten}
    <h3 class="profil-titel">${esc(T.lieblingsvogel)}</h3>
    ${vogelListe}
    <p class="pk-hinweis pk-wolke">${esc(T.wolke)}</p>`;
}

// Klicks im Fenster; true = erledigt
export function profilGestaltenKlick(e, aktionen) {
  const hg = e.target.closest('[data-pk-hg]');
  if (hg) { aktionen.profilKarteAendern('hintergrund', hg.dataset.pkHg); return true; }
  const k = e.target.closest('[data-pk-karte]');
  if (k) { const [art, id] = k.dataset.pkKarte.split(':'); aktionen.profilKarteAendern('karte', id, art); return true; }
  const v = e.target.closest('[data-pk-vogel]');
  if (v) { aktionen.profilKarteAendern('vogel', v.dataset.pkVogel); return true; }
  return false;
}
