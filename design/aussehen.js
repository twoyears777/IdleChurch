// DESIGN: wie die Dinge aussehen, die per JavaScript gezeichnet werden.
// Bilder (Assets) kommen über design/assets.js – fehlt ein Bild, gilt der Platzhalter hier.
import { ASSETS, bild } from './assets.js';
// Farben, Symbole, Abstände der Karte. Alles Optische, das nicht ins CSS passt.

// Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
const MINISTRY_FARBEN = {
  bibel:       { symbol: '📖', dach: '#7fa37a', dachHell: '#a3c29d', wand: '#fbf1dc' },
  orgel:       { symbol: '🎹', dach: '#9a7fb8', dachHell: '#bba3d3', wand: '#f6efe6' },
  jugendkreis: { symbol: '🎮', dach: '#d9824f', dachHell: '#eba57a', wand: '#fcefe0' },
  senioren:    { symbol: '☕', dach: '#c96f73', dachHell: '#de9396', wand: '#fbeee8' },
  lobpreis:    { symbol: '🎤', dach: '#5f8fae', dachHell: '#86afc9', wand: '#eef2ee' },
  kinderkirche:       { symbol: '🧸', dach: '#e0a83c', dachHell: '#f0c66e', wand: '#fdf3dc' },
  kirchenchor:        { symbol: '🎶', dach: '#7a8f5a', dachHell: '#9fb47e', wand: '#f4f0e2' },
  jugendgottesdienst: { symbol: '🔥', dach: '#b85c4a', dachHell: '#d4826f', wand: '#fbece4' },
};
export const MINISTRY_AUSSEHEN = Object.fromEntries(Object.entries(MINISTRY_FARBEN).map(([id, a]) => [id, {
  ...a,
  symbol: bild(ASSETS.ministry(id).symbol, a.symbol),
  gebaeudeBild: ASSETS.ministry(id).gebaeude,
}]));

// Fallback, falls ein neues Ministry hier noch nicht eingetragen ist
export const STANDARD_AUSSEHEN = { symbol: '⛪', dach: '#8a8fa8', dachHell: '#a9aec4', wand: '#f4f4f4' };

export function aussehenFuer(id) {
  return MINISTRY_AUSSEHEN[id] || STANDARD_AUSSEHEN;
}

// Pro Mitarbeiter-Charakter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
const MITARBEITER_FARBEN = {
  hanna:  { bild: '👩‍🦰', farbe: '#a3c29d' },
  johann: { bild: '👴', farbe: '#bba3d3' },
  jonas:  { bild: '🧑‍🦱', farbe: '#eba57a' },
  gerda:  { bild: '👵', farbe: '#de9396' },
  mia:    { bild: '👩‍🎤', farbe: '#86afc9' },
  lena:   { bild: '👩‍🏫', farbe: '#f0c66e' },
  martha: { bild: '👩‍🦳', farbe: '#9fb47e' },
  tim:    { bild: '🧑‍🎸', farbe: '#d4826f' },
};
export const MITARBEITER_AUSSEHEN = Object.fromEntries(Object.entries(MITARBEITER_FARBEN).map(([id, a]) => [id, {
  ...a, bild: bild(ASSETS.mitarbeiter(id), a.bild),
  // Bild im Fenster der Karte mit Rahmen: ohne Porträt bleibt das Fenster leer
  portraet: bild(ASSETS.mitarbeiter(id), ''),
  // ganze Figur in der Spielwelt neben dem Gebäude (ab 0.6.0-5), ohne Bild das Emoji
  figur: bild(ASSETS.mitarbeiter(id), `<span class="figur-emoji">${a.bild}</span>`, 'figur-bild'),
}]));
export const STANDARD_MITARBEITER = { bild: '🙂', portraet: '', figur: '<span class="figur-emoji">🙂</span>', farbe: '#8a8fa8' };

export function mitarbeiterAussehen(id) {
  return MITARBEITER_AUSSEHEN[id] || STANDARD_MITARBEITER;
}

// Seltenheit der Karten (Schlüssel = Stufe aus js/inhalte/regeln.js → seltenheiten).
// symbol = Zeichen unten rechts auf der Karte (wie bei Pokémon: ● gewöhnlich).
// Die Rahmen pro Stufe stehen in design/elemente.css unter .selten-<stufe>.
export const SELTENHEIT_AUSSEHEN = {
  gewoehnlich: { symbol: '●' },
};
// Kartenrahmen als Bild (aus Canva), pro Kartenart und Seltenheit.
// Steht eine Stufe hier, bekommt die Karte den Bild-Rahmen; die Felder darauf liegen in
// design/elemente.css unter .mit-rahmen. Sonst gilt der gezeichnete Rahmen.
export const KARTEN_RAHMEN = {
  charakter: ['gewoehnlich'],
  ministry: ['gewoehnlich'],
};
export function kartenRahmen(art, stufe) {
  return (KARTEN_RAHMEN[art] || []).includes(stufe) ? ASSETS.karte(art, stufe) : null;
}

// Bild im Fenster einer Karte mit Rahmen (ab 0.6.0): zwei Ebenen übereinander.
// Hinten der Hintergrund des Ministrys (assets/ministries/<id>/hintergrund.webp),
// vorne das Gebäude (Ministry-Karte) bzw. die Figur (Charakter-Karte, steht vor dem Hintergrund ihres Ministrys).
// Fehlt ein Bild, bleibt die Ebene leer bzw. es gilt der Platzhalter.
function ebenen(hintergrundPfad, vorneHtml, art) {
  return `<span class="karten-bild kb-${art}">${bild(hintergrundPfad, '', 'kb-hintergrund')}`
    + `<span class="kb-vorne">${vorneHtml}</span></span>`;
}
export function kartenBildMinistry(id, gebaeudeHtml) {
  return ebenen(ASSETS.ministry(id).hintergrund, gebaeudeHtml, 'ministry');
}
export function kartenBildCharakter(id, ministryId) {
  const a = MITARBEITER_FARBEN[id] || STANDARD_MITARBEITER;
  return ebenen(ASSETS.ministry(ministryId).hintergrund,
    bild(ASSETS.mitarbeiter(id), `<span class="kb-emoji">${a.bild}</span>`, 'kb-figur'), 'charakter');
}

export function seltenheitAussehen(stufe) {
  return SELTENHEIT_AUSSEHEN[stufe] || SELTENHEIT_AUSSEHEN.gewoehnlich;
}

// Erfolge: Symbol pro Erfolg (Schlüssel = id aus js/inhalte/erfolge.js)
export const ERFOLG_AUSSEHEN = {
  boni: { symbol: bild(ASSETS.erfolge.symbol('boni'), '⭐') },
  charakter: { symbol: bild(ASSETS.erfolge.symbol('charakter'), '🙌') },
  ministry: { symbol: bild(ASSETS.erfolge.symbol('ministry'), '⛪') },
  rang: { symbol: bild(ASSETS.erfolge.symbol('rang'), '🏅') },
};
export function erfolgAussehen(id) {
  return ERFOLG_AUSSEHEN[id] || { symbol: '🏆' };
}
// Medaillen-Reihe, von unten nach oben. Die Stufen eines Erfolgs werden gleichmäßig darauf
// verteilt (bei 15 Stufen: 1–3 Holz, 4–6 Bronze …). Farben in thema.css (--medaille-…),
// Bilder in assets/erfolge/medaille-<art>.webp (fehlt eines, bleibt die gemalte Medaille).
export const MEDAILLEN = ['holz', 'bronze', 'silber', 'gold', 'holo'];
export function medailleFuer(erreicht, gesamt) {
  if (erreicht <= 0) return 'leer';
  return MEDAILLEN[Math.min(MEDAILLEN.length - 1, Math.floor(((erreicht - 1) / gesamt) * MEDAILLEN.length))];
}
// Noch keine Stufe: graue Holz-Medaille (Graustufen kommen aus elemente.css, .m-leer)
export function medailleBild(art) {
  return ASSETS.erfolge.medaille(art === 'leer' ? 'holz' : art);
}

// Gemeinsame Farben der Zeichnungen
export const ZEICHEN_FARBEN = {
  rand: '#3a2a1e',
  holz: '#8a5a3b',
  glas: '#f6dfa0',
  kreuz: '#f2c14e',
  schatten: 'rgba(70,50,25,.2)',
  gesperrtDach: '#b9ab98',
  gesperrtWand: '#ece3d3',
  wegRand: '#b89a6a',
  weg: '#e8d3a6',
  wegMitte: '#c9ad7c',
  wegSchatten: 'rgba(90,65,35,.18)',
  gras: '#7fa86a',
};

// Handgezeichnete Deko (später durch Bilder aus assets/ ersetzbar)
const STRICH = 'stroke="#3a2a1e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const BAUM_RUND = `<svg viewBox="0 0 60 70"><path d="M28 68 L29 44 M32 68 L31 44" ${STRICH} fill="none"/><path d="M30 6 C14 6 6 18 9 30 C4 40 14 50 26 46 C34 52 50 46 50 36 C58 28 50 12 38 12 C36 8 33 6 30 6 Z" fill="#8fb87a" ${STRICH}/><path d="M18 26 q4 -4 8 0 M34 20 q4 -3 7 1 M26 36 q4 -3 8 0" fill="none" stroke="#6e9a5c" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const BAUM_SPITZ = `<svg viewBox="0 0 60 74"><path d="M30 72 L30 56" ${STRICH} fill="none"/><path d="M30 4 L14 30 L22 29 L9 48 L20 47 L7 60 L53 59 L40 47 L51 48 L38 29 L46 30 Z" fill="#6f9a66" ${STRICH}/></svg>`;
const BUSCH = `<svg viewBox="0 0 60 40"><path d="M6 36 C0 26 10 16 18 20 C20 8 36 6 40 16 C50 12 60 24 54 36 Z" fill="#9cc287" ${STRICH}/><circle cx="22" cy="26" r="2.5" fill="#d9824f"/><circle cx="38" cy="24" r="2.5" fill="#d9824f"/></svg>`;
const BLUME = `<svg viewBox="0 0 50 50"><path d="M25 48 C24 38 26 32 25 26" ${STRICH} fill="none"/><path d="M25 38 q-8 -6 -12 0 q6 4 12 0" fill="#8fb87a" ${STRICH}/><circle cx="25" cy="18" r="11" fill="#f2c14e" ${STRICH}/><circle cx="25" cy="18" r="4" fill="#d9824f"/></svg>`;

// Symbole für Oberfläche und Karte
export const SYMBOLE = {
  spenden: '🪙',
  segen: '✨',
  prestige: '🕊️',
  zuruecksetzen: '🔄',
  karten: bild(ASSETS.leiste.karten, '🃏'),
  shop: bild(ASSETS.leiste.shop, '🛒'),
  erfolge: bild(ASSETS.leiste.erfolge, '🏆'),
  einstellungen: bild(ASSETS.leiste.einstellungen, '⚙️'),
  ertrag: '🎁',
  level: '⬆️',
  verbesserbar: '⬆️', // Abzeichen in der Karten-Übersicht
  tempo: '⚡',
  auto: '⚙️',
  zurueck: '‹',
  schliessen: '✕', // Knopf oben rechts in Fenstern
  weiter: '›',     // Pfeil am Ministry-Schild der Charakter-Karte
  unendlich: '∞',  // Zahl zu groß zum Anzeigen
  fertig: '✓', // Erfolg: alle Stufen geschafft
  erfolgErreicht: '🎉', // Hinweis oben, wenn eine Erfolgs-Stufe geschafft ist
  deko: [
    bild(ASSETS.deko.baumRund, BAUM_RUND), bild(ASSETS.deko.baumSpitz, BAUM_SPITZ), bild(ASSETS.deko.busch, BUSCH),
    bild(ASSETS.deko.baumRund, BAUM_RUND), bild(ASSETS.deko.blume, BLUME), bild(ASSETS.deko.baumSpitz, BAUM_SPITZ),
    bild(ASSETS.deko.busch, BUSCH), bild(ASSETS.deko.baumRund, BAUM_RUND),
  ],
};

// Bewegung in der Spielwelt
export const ANIMATION = {
  // Fliegende Zahlen (+Spenden) pro Ministry höchstens so oft; schnellere Auszahlungen werden zusammengezählt
  flugAbstandMs: 450,
  // Wie lange etwas zu sehen ist (in ms). Passt zu den Animationen in design/elemente.css.
  flugMs: 1300,              // „+123“ über dem Gebäude (Animation „fliegen“)
  hinweisAusblendenMs: 2600, // Hinweis oben („Erfolg erreicht!“) fängt an zu verschwinden …
  hinweisWegMs: 3100,        // … und ist dann weg
  segenFlugNachBonusMs: 350, // „+1 Segen“ kommt kurz nach „Bonus!“
  segenFlugNachPrestigeMs: 300, // „+n Segen“ nach dem Prestige, wenn die neue Welt steht
};

// Aufteilung der Karte (in px)
export const KARTE_MASSE = {
  platzProMinistry: 270,  // senkrechter Abstand der Ministries (0.7.0: von 330 enger zusammen, Wunsch Lukas)
  obenFrei: 150,
  untenFrei: 30,
  randAbstand: 0.04,     // Abstand der Gebäude vom Rand (Anteil der Breite)
  halbeBreite: 100,      // Abstand der Block-Mitte vom Rand (px), Platz für drei Knöpfe
  wegBreite: 64,
  wegInnen: 52,
  wegKachel: 160,         // Größe einer Weg-Kachel (Textur) in px
  grasAbstand: 95,        // Abstand der Grasbüschel am Wegrand
  dekoAbstand: 170,
  // Verlauf des Wegs (ab 0.7.0 hier statt in js/ansicht/welt.js, Werte unverändert)
  wegZielLinks: 0.7,      // Weg läuft bei einem linken Gebäude auf 70 % der Breite (rechts: 30 %)
  wegZielRechts: 0.3,
  wegZielHoehe: 0.45,     // Höhe des Wegpunkts im Platz (Anteil von platzProMinistry)
  wegStartUnter: 20,      // Weg beginnt so weit unter dem unteren Rand
  wegBogenOben: 120,      // Bogen des Wegs über dem obersten Gebäude
  grasStart: 40,          // erstes Grasbüschel nach so vielen px Weg, letztes so weit vor dem Ende: grasEnde
  grasEnde: 20,
  dekoStart: 40,          // erste/letzte Deko so weit vom Rand der Welt
  dekoRandMin: 4,         // Deko-Abstand zum Bildschirmrand: 4 px + kleine Verschiebung (0–15 px)
  dekoRandSpiel: 16,
  falterUntenFrei: 60,    // Schmetterlinge nicht tiefer als so weit über dem unteren Rand
  // Fortschrittsring über dem Gebäude (SVG-Maße)
  ringGroesse: 58,
  ringRadius: 25,
};
