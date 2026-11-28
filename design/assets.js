// DESIGN: Bilder (Assets) und ihre Plätze im Spiel.
// So setzt man ein Bild ein: Datei mit genau dem Namen aus dieser Liste in den Ordner assets/ legen – fertig.
// Fehlt eine Datei, zeigt das Spiel automatisch den Platzhalter (Emoji oder Zeichnung).
// Maße und Formate stehen in assets/LIES-MICH.md.

export const ASSETS = {
  // Untere Leiste
  leiste: {
    karten: 'assets/ui/leiste-karten.png',
    shop: 'assets/ui/leiste-shop.png',
    erfolge: 'assets/ui/leiste-erfolge.png',
    einstellungen: 'assets/ui/leiste-einstellungen.png',
  },
  // Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
  ministry: (id) => ({
    symbol: `assets/ministries/${id}/symbol.png`,
    gebaeude: `assets/ministries/${id}/gebaeude.webp`,
    // Hintergrund im Bildfenster der Karte (auch für den Charakter dieses Ministrys)
    hintergrund: `assets/ministries/${id}/hintergrund.webp`,
  }),
  // Pro Mitarbeiter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
  // Figur des Charakters, freigestellt (transparent); steht auf der Karte vor dem Hintergrund seines Ministrys
  mitarbeiter: (id) => `assets/mitarbeiter/${id}.webp`,
  // Kartenrahmen aus Canva (art = 'charakter' …, stufe = Seltenheit aus js/inhalte/regeln.js)
  karte: (art, stufe) => `assets/karten/${art}-${stufe}.png`,
  // Hintergrund im Bildfenster einer seltenen Karte ohne eigenes Ministry (ab 0.8.0-3, z. B. Maria),
  // stufe = Seltenheit, z. B. assets/karten/hintergrund-selten.webp
  kartenHintergrund: (stufe) => `assets/karten/hintergrund-${stufe}.webp`,
  // Spielwelt: Hintergrundbild (wird in design/thema.css als --welt-bild gesetzt)
  // und Leben darüber (Wolken, Schmetterlinge, siehe design/leben.js)
  welt: {
    hintergrund: 'assets/welt/hintergrund.webp',
    weg: 'assets/welt/weg.webp', // nahtlose Kachel für den Sandweg
    wolke: 'assets/welt/wolke.png',
    schmetterling: 'assets/welt/schmetterling.png',
  },
  // Erfolge: ein Symbol pro Erfolg (id aus js/inhalte/erfolge.js) und eine Medaille pro Rang
  // (holz, bronze, silber, gold, holo – siehe MEDAILLEN in design/aussehen.js)
  erfolge: {
    symbol: (id) => `assets/erfolge/symbol-${id}.webp`,
    medaille: (art) => `assets/erfolge/medaille-${art}.webp`,
  },
  // Truhen im Shop (ab 0.8.0), eine Datei pro Truhe (id aus js/inhalte/truhen.js), z. B. assets/truhen/holz.webp,
  // Kollekten-Korb (ab 0.8.0-2): assets/truhen/korb.webp
  truhen: (id) => `assets/truhen/${id}.webp`,
  // Deko am Wegrand
  deko: {
    baumRund: 'assets/deko/baum-rund.png',
    baumSpitz: 'assets/deko/baum-spitz.png',
    busch: 'assets/deko/busch.png',
    blume: 'assets/deko/blume.png',
  },
};

function attr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Bild mit Platzhalter: lädt die Datei nicht, wird der Platzhalter eingesetzt.
export function bild(pfad, platzhalter, klasse = '') {
  return `<img class="asset ${klasse}" src="${attr(pfad)}" alt="" draggable="false"`
    + ` data-ersatz="${attr(platzhalter)}" onerror="this.outerHTML=this.dataset.ersatz">`;
}
