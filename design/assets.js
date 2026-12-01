// DESIGN: Bilder (Assets) und ihre Plätze im Spiel.
// So setzt man ein Bild ein: Datei mit genau dem Namen aus dieser Liste in den Ordner assets/ legen – fertig.
// Fehlt eine Datei, zeigt das Spiel automatisch den Platzhalter (Emoji oder Zeichnung).
// Maße und Formate stehen in assets/LIES-MICH.md.

export const ASSETS = {
  // Untere Leiste
  leiste: {
    karten: 'assets/ui/leiste-karten.webp', // bleibt als Ersatzbild für die beiden neuen Knöpfe, bis deren Bilder da sind
    ministries: 'assets/ui/leiste-ministries.webp', // ab 0.21.0 (Wunsch Lukas): ersetzt den einen Karten-Knopf
    charaktere: 'assets/ui/leiste-charaktere.webp', // ab 0.21.0
    shop: 'assets/ui/leiste-shop.webp',
    erfolge: 'assets/ui/leiste-erfolge.webp',
    einstellungen: 'assets/ui/leiste-einstellungen.webp',
  },
  // Symbole (ab 0.10.0-5): ersetzen das Emoji überall, wo sie angezeigt werden
  symbole: {
    segen: 'assets/ui/segen.webp', // goldener Tropfen (Canva; ab 0.20.0 im Menü-Icon-Stil)
    spenden: 'assets/ui/spenden.webp', // ab 0.11.0-2 Münze mit Kreuz; ab 0.18.1 im Stil des Tempo-Knopfs (Canva, dicke Kontur)
    prestige: 'assets/ui/prestige.webp', // ab 0.11.0-2: Krone mit Kreuz (Canva; ab 0.20.0 im Menü-Icon-Stil)
    rangliste: 'assets/ui/rangliste.webp', // ab 0.14.0: Medaille (Canva, Menü-Stil), Rangliste-Knopf oben
    konto: 'assets/ui/konto.webp', // ab 0.21.0: Person mit Schloss (Menü-Stil), Konto-Bereich in den Einstellungen
    // ab 0.14.0 (Canva, Menü-Stil): ersetzen die übrigen Emojis
    uhr: 'assets/ui/uhr.webp', // Sanduhr: Countdown über König David und Daniel
    karte: 'assets/ui/karte.webp', // eine Karte: Daniels Blase, fliegende Karte, Meldung „+X Karten“
    level: 'assets/ui/level.webp', // Pfeil nach oben: Level in den Kartendetails, Abzeichen „verbesserbar“
    zuruecksetzen: 'assets/ui/zuruecksetzen.webp', // zwei Pfeile im Kreis: Prestige-Fenster
    tempoKnopf: 'assets/ui/tempo.webp', // ab 0.17.0 (Canva, Menü-Stil): Tempo-Knopf unten rechts in der Spielwelt; ab 0.21.0 Vorspul-Pfeile mit Faktor (Wunsch Lukas, statt Uhr)
    gratis: 'assets/ui/gratis.webp', // ab 0.20.0 (kommt aus Canva): Abzeichen „GRATIS!“ über dem Shop-Symbol; fehlt die Datei, zeichnet CSS die Plakette
  },
  // Sprechblase (ab 0.16.0, Canva, Menü-Stil): Namens-Blase unter den Symbolen oben, Zipfel oben
  sprechblase: 'assets/ui/sprechblase.webp',
  // Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
  ministry: (id) => ({
    gebaeude: `assets/ministries/${id}/gebaeude.webp`,
    // Hintergrund im Bildfenster der Karte (auch für den Charakter dieses Ministrys)
    hintergrund: `assets/ministries/${id}/hintergrund.webp`,
  }),
  // Pro Mitarbeiter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
  // Figur des Charakters, freigestellt (transparent); steht auf der Karte vor dem Hintergrund seines Ministrys
  mitarbeiter: (id) => `assets/mitarbeiter/${id}.webp`,
  // Figur des Charakters in der Spielwelt (ab 0.11.0-4), flacher Cartoon-Stil wie Wiese, Weg und Gebäude.
  // Fehlt die Datei, steht dort die gemalte Figur von der Karte.
  mitarbeiterWelt: (id) => `assets/mitarbeiter/welt/${id}.webp`,
  // Vorläufige Bilder (ab 0.20.0): Solange die eigenen Canva-Bilder der neuen Charaktere fehlen
  // (assets/mitarbeiter/<id>.webp und assets/mitarbeiter/welt/<id>.webp), steht dort das Bild dieses Charakters.
  // Liegt die eigene Datei da, wird sie automatisch genommen. Seit 0.20.0 haben alle eigene Bilder → leer.
  mitarbeiterVorlaeufig: {},
  // Kartenrahmen aus Canva (art = 'charakter' …, stufe = Seltenheit aus js/inhalte/regeln.js)
  karte: (art, stufe) => `assets/karten/${art}-${stufe}.webp`,
  // Hintergrund im Bildfenster einer seltenen Karte ohne eigenes Ministry (ab 0.8.0-3, z. B. Maria),
  // stufe = Seltenheit, z. B. assets/karten/hintergrund-selten.webp
  // Ab 0.20.0: assets/karten/hintergrund-ultraSelten.webp (Lava, Canva); fehlt sie,
  // zeigt das Bildfenster die Lava aus CSS (design/elemente.css → .selten-ultraSelten).
  kartenHintergrund: (stufe) => `assets/karten/hintergrund-${stufe}.webp`,
  // Vorläufige Kartenrahmen (ab 0.20.0): Solange assets/karten/charakter-ultraSelten.webp fehlt, nimmt die Karte den
  // Rahmen „Sehr Selten“ und färbt ihn per CSS glutrot (.rahmen-ersatz). Mit der Canva-Datei: Zeile löschen.
  kartenRahmenVorlaeufig: { 'charakter-ultraSelten': 'sehrSelten' },
  // Spielwelt: Hintergrundbild (wird in design/thema.css als --welt-bild gesetzt)
  // und Leben darüber (Wolken, Schmetterlinge, siehe design/leben.js)
  welt: {
    wiese: 'assets/welt/wiese.webp', // Grundtextur der Spielwelt (ab 0.9.0-10), nahtlose Kachel
    weg: 'assets/welt/weg.webp', // nahtlose Kachel für den Sandweg
    wolke: 'assets/welt/wolke.png',
    schmetterling: 'assets/welt/schmetterling.png',
    karren: 'assets/welt/karren.webp', // Bibel-Karren auf dem Weg (ab 0.15.0), Cartoon-Stil, freigestellt
    // ab 0.21.0: Vögel, die ab und zu über die Welt fliegen (Flügel oben / unten, 192 × 128); sonst SVG-Silhouette
    vogel1: 'assets/welt/vogel-1.webp',
    vogel2: 'assets/welt/vogel-2.webp',
  },
  // ab 0.21.1 (Wunsch Lukas): Marktplatz aus einzelnen Teilen ohne Boden (ausgeschnitten aus dem Canva-Bild von 0.21.0,
  // freigestellt); fehlt eine Datei, zeichnet design/marktplatz.js einen Ersatz
  markt: {
    standRot: 'assets/welt/markt-stand-rot.webp',     // 343 × 337, mit Busch, Kiste, Korb
    standGruen: 'assets/welt/markt-stand-gruen.webp', // 397 × 282, mit Busch, Korb
    standGelb: 'assets/welt/markt-stand-gelb.webp',   // 327 × 359, mit Busch, Kiste, Korb
    brunnen: 'assets/welt/markt-brunnen.webp',        // 378 × 300
  },
  // ab 0.21.0: Deko auf dem Marktplatz (Platz und Größe in design/marktplatz.js); fehlt eine Datei, zeichnet SVG/CSS einen Ersatz
  marktDeko: {
    fahne: 'assets/deko/fahne.webp',         // Fahne an Mast (Mast links), weht per CSS
    apfelbaum: 'assets/deko/apfelbaum.webp', // Apfelbaum am Rand, Eva steht daneben
    kaefig: 'assets/deko/kaefig.webp',       // Käfig mit Gitterstäben (dazwischen transparent), steht vor Stephanus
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
  // Vorläufige Truhenbilder (id → Bild einer anderen Truhe), solange die eigene Datei fehlt. Seit 0.20.0 leer (bronze.webp da).
  truhenVorlaeufig: {},
  // Quest-Symbole (ab 0.19.0, Canva, Menü-Icon-Stil): assets/ui/quest-<art>.webp, art aus js/inhalte/quests.js.
  // Segen und Spenden nutzen ihre normalen Symbole (design/aussehen.js → QUEST_SYMBOLE).
  quest: (art) => `assets/ui/quest-${art}.webp`,
  // Deko am Wegrand
  // Deko in der Spielwelt (ab 0.9.0-10): Bilder in assets/deko/, eingetragen in design/deko.js
  deko: (datei) => 'assets/deko/' + datei,
};

function attr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Bilder, die sich in dieser Sitzung nicht laden ließen (fehlende Datei). Für sie gibt es gleich
// den Platzhalter, statt sie bei jedem Neuzeichnen wieder anzufragen (ab 0.7.0).
const FEHLEND = (globalThis.__idlechurchFehlendeBilder ||= new Set());

// Bild mit Platzhalter: lädt die Datei nicht, wird der Platzhalter eingesetzt (und gemerkt).
// decoding="async": große Bilder werden im Hintergrund entpackt, das Spiel ruckelt nicht.
export function bild(pfad, platzhalter, klasse = '') {
  if (FEHLEND.has(pfad)) return platzhalter;
  return `<img class="asset ${klasse}" src="${attr(pfad)}" alt="" draggable="false" decoding="async"`
    + ` data-ersatz="${attr(platzhalter)}"`
    + ` onerror="globalThis.__idlechurchFehlendeBilder?.add(this.getAttribute('src'));this.outerHTML=this.dataset.ersatz">`;
}

// Bilder in einem fertigen Stück HTML (z. B. aus vorbereiteten Symbolen), die schon als fehlend
// bekannt sind, gleich durch ihren Platzhalter ersetzen.
export function fehlendeBilderErsetzen(wurzel) {
  if (!FEHLEND.size) return;
  for (const img of wurzel.querySelectorAll('img[data-ersatz]')) {
    if (!FEHLEND.has(img.getAttribute('src'))) continue;
    const t = document.createElement('template');
    t.innerHTML = img.dataset.ersatz;
    img.replaceWith(t.content);
  }
}

// Bilder, die beim Spielstart im Leerlauf vorgeladen werden (ab 0.20.0, Wunsch Lukas: Kartenübersicht soll sofort da sein).
// Die Listen (Ministry-, Charakter-, Truhen-Ids, Seltenheiten) liefert main.js aus den Inhalten.
export function vorladePfade({ ministries = [], charaktere = [], truhen = [], seltenheiten = [] }) {
  const pfade = [];
  for (const id of ministries) pfade.push(ASSETS.ministry(id).hintergrund);
  for (const id of charaktere) pfade.push(ASSETS.mitarbeiter(id));
  for (const st of seltenheiten) {
    pfade.push(ASSETS.karte('ministry', st), ASSETS.karte('charakter', st), ASSETS.kartenHintergrund(st));
  }
  for (const id of truhen) pfade.push(ASSETS.truhen(id));
  pfade.push(ASSETS.symbole.level, ASSETS.symbole.karte, ASSETS.symbole.segen, ASSETS.symbole.spenden);
  // ab 0.21.0: Marktplatz, seine Deko und die Vögel (fliegen erst später los – vorher geladen, damit kein Bild fehlt)
  pfade.push(...Object.values(ASSETS.markt), ASSETS.welt.vogel1, ASSETS.welt.vogel2, ...Object.values(ASSETS.marktDeko));
  return [...new Set(pfade)];
}
