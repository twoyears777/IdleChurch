// DESIGN: Bilder (Assets) und ihre Plätze im Spiel.
// So setzt man ein Bild ein: Datei mit genau dem Namen aus dieser Liste in den Ordner assets/ legen – fertig.
// Fehlt eine Datei, zeigt das Spiel automatisch den Platzhalter (Emoji oder Zeichnung).
// Maße und Formate stehen in assets/LIES-MICH.md.

// ── EVENT-SCHALTER (ab 0.22.0, Wunsch Lukas: „alle Assets für ein Event austauschen“) ─────────────────────
// So geht's:
//  1. Ordner anlegen, z. B. assets/events/weihnachten/, darin dieselbe Ordnerstruktur wie in assets/
//     (z. B. assets/events/weihnachten/ui/segen.webp ersetzt assets/ui/segen.webp,
//      assets/events/weihnachten/ministries/bibel/gebaeude.webp ersetzt das Bibel-Gebäude).
//  2. Unten bei EVENT_BILDER einen Eintrag anlegen und JEDE ausgetauschte Datei in `dateien` eintragen
//     (Pfad ab assets/, ohne „assets/“). Nur diese Dateien werden umgeleitet – alles andere bleibt das normale Bild.
//     So gibt es keine Anfragen nach Dateien, die es gar nicht gibt.
//  3. EVENT = 'weihnachten' setzen, `npm run dateien`, version.json hochzählen. Zum Beenden wieder EVENT = null.
// Standard: EVENT = null → das Spiel nimmt genau die normalen Bilder (keine Änderung).
// Gilt für alle Bilder aus dieser Datei, auch Wiese und Sprechblase aus dem CSS (--wiese-bild, --sprechblase-bild).
// Ab 0.24.0 (Event-Lauf): js/start.js setzt globalThis.__idlechurchEventBilder (z. B. 'weihnachten'), bevor der Event-Lauf
// geladen wird – dann gelten die Event-Bilder nur im Event-Lauf, das normale Spiel bleibt unberührt.
export const EVENT = globalThis.__idlechurchEventBilder || null;
export const EVENT_BILDER = {
  // Weihnachts-Event (ab 0.24.0): Schnee-Wiese und Schneeweg per Skript aus wiese/weg (werkzeuge/schnee.py), Rest aus Canva
  weihnachten: { ordner: 'assets/events/weihnachten/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp'] }, // Schlitten statt Karren, Stern statt Münze (Canva 0.24.0)
  // Rave Night (ab 0.50.0): Nacht-Wiese/-Weg per Skript (werkzeuge/rave.py), Equipment-Van, Glowsticks, Banner aus Canva
  rave: { ordner: 'assets/events/rave/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    // ab 0.51.0 (Wunsch Lukas: „ganz neue Grafiken“ für die Ministries): Party-Aufbauten aus Canva
    'ministries/jugendgottesdienst/gebaeude.webp', 'ministries/lobpreis/gebaeude.webp', 'ministries/pfadfinder/gebaeude.webp', 'ministries/bibel/gebaeude.webp', 'ministries/kirchencafe/gebaeude.webp', 'ministries/jugendkreis/gebaeude.webp'] },
  // Eisdisco (ab 0.65.0): Schnee-Wiese/-Weg und Schlitten von Weihnachten, Party-Gebäude, Glowsticks und Knopf von Rave
  eisdisco: { ordner: 'assets/events/eisdisco/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    'ministries/jugendgottesdienst/gebaeude.webp', 'ministries/lobpreis/gebaeude.webp', 'ministries/pfadfinder/gebaeude.webp', 'ministries/bibel/gebaeude.webp', 'ministries/kirchencafe/gebaeude.webp', 'ministries/jugendkreis/gebaeude.webp'] },
  // Kritzel-Kirche (ab 0.83.0): alles per Skript gezeichnet (werkzeuge/kritzel/bauen.py) – Karopapier, Bleistift-Weg,
  // Papierflieger statt Van, Buntstifte; Gebäude bunt (gebaut) und als Bleistift-Skizze (noch nicht gebaut, gebaeude-skizze)
  kritzel: { ordner: 'assets/events/kritzel/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)],
    skizzen: true }, // ministries/<id>/gebaeude-skizze.webp im Event-Ordner (ASSETS.ministry(id).skizze)
  // Dirt-Kirche (ab 0.90.0, Wunsch Lukas: Welt aus Klötzchen): alles per Skript (python3 werkzeuge/block/bauen.py) – Grasblöcke,
  // Kiesweg-Blöcke, Lore statt Van, Klötzchen als Währung; Gebäude gebaut und als Baustelle (gebaeude-skizze = Bauplan + Gerüst)
  block: { ordner: 'assets/events/block/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)],
    skizzen: true },
  // Dschungel-Kirche (ab 1.5.0): Gebäude, Safari-Jeep, Bananen, Knopf und Banner aus Canva (Export-Design DAHd1d5mANk),
  // Urwald-Wiese, Matschpfad und Glühwürmchen-Lichter per Skript (python3 werkzeuge/dschungel.py <canva-ordner>)
  dschungel: { ordner: 'assets/events/dschungel/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // Goldrausch (ab 1.10.0): Gebäude, Postkutsche, Goldnugget, Knopf, Banner und Wüstenboden aus Canva (Export-Design DAHeMDHRH_0),
  // staubige Straße und Laternen-Lichter per Skript (python3 werkzeuge/goldrausch.py <canva-ordner>)
  goldrausch: { ordner: 'assets/events/goldrausch/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // Atlantis (ab 1.11.0): Gebäude, U-Boot, Perle, Knopf, Banner und Sandboden aus Canva (Export-Design Atlantis 1.11.0),
  // Sandweg und Leuchtperlen-Lichter per Skript (python3 werkzeuge/atlantis.py <canva-ordner>)
  atlantis: { ordner: 'assets/events/atlantis/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // Arche Noah (ab 1.25.0): alles in 3D per Skript gerechnet (werkzeuge/arche/: bilder.py → export.py), kein Canva
  arche: { ordner: 'assets/events/arche/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // Turmbau zu Babel (ab 1.31.0): wie die Arche alles in 3D per Skript (werkzeuge/babel/: bilder.py → banner.py → export.py → boden.py)
  babel: { ordner: 'assets/events/babel/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // ab 1.33.0: David gegen Goliath, Die Speisung der 5000, Jona und der große Fisch – alles in 3D per Skript (werkzeuge/<ordner>/)
  david: { ordner: 'assets/events/david/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  speisung: { ordner: 'assets/events/speisung/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  jona: { ordner: 'assets/events/jona/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  // ab 1.34.0: Josef in Ägypten, Die Hochzeit zu Kana, Durchs Rote Meer – ebenso 3D per Skript (werkzeuge/<ordner>/)
  josef: { ordner: 'assets/events/josef/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  kana: { ordner: 'assets/events/kana/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
  rotesmeer: { ordner: 'assets/events/rotesmeer/', dateien: ['welt/wiese.webp', 'welt/weg.webp', 'welt/karren.webp', 'ui/spenden.webp', 'ui/stern.webp', 'ui/event-banner.webp',
    ...['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis'].map((m) => `ministries/${m}/gebaeude.webp`)] },
};

// Liefert den Event-Pfad, wenn das Event genau diese Datei austauscht, sonst den normalen Pfad.
export function eventPfad(pfad, event = EVENT_BILDER[EVENT]) {
  if (!event || typeof pfad !== 'string' || !pfad.startsWith('assets/')) return pfad;
  const rest = pfad.slice('assets/'.length);
  return event.dateien.includes(rest) ? event.ordner + rest : pfad;
}

// Leitet alle Pfade in ASSETS (Texte und Pfad-Funktionen) über eventPfad. Ohne Event bleibt alles, wie es ist.
function eventUmleiten(wert, event = EVENT_BILDER[EVENT]) {
  if (!event || !event.dateien.length) return wert;
  if (typeof wert === 'string') return eventPfad(wert, event);
  if (typeof wert === 'function') return (...a) => eventUmleiten(wert(...a), event);
  if (wert && typeof wert === 'object') {
    return Object.fromEntries(Object.entries(wert).map(([k, v]) => [k, eventUmleiten(v, event)]));
  }
  return wert;
}

// Sounds (ab 0.59.2, Kenney CC0): Datei zu einem Namen aus design/klang.js
export const soundPfad = (name) => `assets/sounds/${name}.mp3`;

export const ASSETS = eventUmleiten({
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
    reroll: 'assets/ui/reroll.webp', // ab 0.33.0 (Menü-Stil, 256 × 256, transparent): zwei Kreispfeile am Reroll-Knopf im Karten-Shop
    hinweisPfeil: 'assets/ui/pfeil.webp', // ab 0.33.0 (Canva, Menü-Stil, 256 × 256, transparent, zeigt nach oben): Hinweis-Pfeil zu Abholbarem in der Spielwelt
    tempoKnopf: 'assets/ui/tempo.webp', // ab 0.17.0 (Canva, Menü-Stil): Tempo-Knopf unten rechts in der Spielwelt; ab 0.21.0 Vorspul-Pfeile mit Faktor (Wunsch Lukas, statt Uhr)
    feedback: 'assets/ui/feedback.webp', // ab 0.23.0 (Canva, Menü-Stil): Feedback-Button links unter den Quests
    pass: 'assets/ui/pass.webp', // ab 0.23.0 (Canva, Menü-Stil): Symbol des Passes „Die gute Rase“ rechts unter den Quests
    // ab 0.40.0 (Canva, Menü-Stil, 256 × 256, transparent): Vergleich „Aktueller Bonus / Aktueller Malus“ im Prestige-Fenster
    bonus: 'assets/ui/bonus.webp', // Taube
    malus: 'assets/ui/malus.webp', // Gewitterwolke
    // ab 0.20.0: Abzeichen „GRATIS!“ über dem Shop-Symbol; solange null, zeichnet CSS die Plakette.
    // ab 0.60.0 null statt Pfad (Datei gibt es noch nicht → sonst bei jedem Start eine 404-Anfrage). Mit Bild: 'assets/ui/gratis.webp'
    gratis: null,
  },
  // ab 0.22.0: leerer Rahmen des Fortschrittsbalkens auf der Ministry-Karte (Füllung per CSS); fehlt die Datei, zeichnet CSS den Balken
  fortschrittBalken: 'assets/ui/fortschritt-balken.webp',
  // ab 0.23.0 (Canva): Banner hinter dem Titel „Die gute Rase“ im Pass-Fenster (Titel als Schrift darüber); fehlt die Datei, zeichnet CSS das Band
  passBanner: 'assets/ui/pass-banner.webp',
  // ab 0.32.0 (kommt aus Canva): Hintergrund des Bestätigungsfensters vor dem Truhenkauf (Pergament-/Holztafel im Shop-Stil,
  // Hochformat ca. 4:5, Inhalt per HTML darüber); fehlt die Datei, zeichnet CSS die Tafel wie die Shop-Fenster
  truheBestaetigung: 'assets/ui/truhe-bestaetigung.webp',
  // ab 0.26.0 (Canva, Menü-Stil, Wunsch Lukas: Pass grafisch aufwendiger): Belohnungsfeld, Stufen-Raute, Schloss, Haken-Siegel.
  // Fehlt eine Datei, zeichnet CSS Feld/Raute bzw. es erscheint das Emoji.
  passFeld: 'assets/ui/pass-feld.webp',
  passRaute: 'assets/ui/pass-raute.webp',
  passSchloss: 'assets/ui/pass-schloss.webp',
  passHaken: 'assets/ui/pass-haken.webp',
  // Sprechblase (ab 0.16.0, Canva, Menü-Stil): Namens-Blase unter den Symbolen oben, Zipfel oben
  sprechblase: 'assets/ui/sprechblase.webp',
  // ab 0.32.0 (Trades): Cartoon-Sprechblase als Hintergrund des Trade-Fensters. trade-blase.webp = Körper der Blase
  // (960 × 454, Canva) – wird in 9 Teilen aufgezogen (Ecken und Kontur bleiben bei jeder Fenstergröße unverzerrt, Schnitte in
  // design/elemente.css → .trade-fenster.mit-bild::before). trade-zipfel.webp = Zipfel (90 × 54, gleiche Farben und Konturstärke),
  // sitzt unter bzw. über dem Fenster und zeigt auf die Figur. null → Menü-Optik (helles Feld mit dunkler Kontur), kein 404.
  tradeBlase: 'assets/ui/trade-blase.webp',
  tradeZipfel: 'assets/ui/trade-zipfel.webp',
  // ab 0.44.0-3 (Feedback Lukas: Zipfel zeigte nicht auf die Figur): kleine Trade-Blase über/neben der Figur.
  // trade-sprechblase.webp = Körper ohne Zipfel (619 × 200, Canva, Stil wie sprechblase.webp, in 9 Teilen aufgezogen);
  // trade-sprechblase-zipfel.webp = Zipfel (96 × 60, zeigt nach oben, gleiche Farben/Kontur), wird per CSS gedreht und
  // auf den Kopf der Figur gerichtet (js/ansicht/trade.js → zipfelSetzen). null → alte Blase mit festem Zipfel.
  tradeSprechblase: 'assets/ui/trade-sprechblase.webp',
  tradeSprechblaseZipfel: 'assets/ui/trade-sprechblase-zipfel.webp',
  // Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
  ministry: (id) => ({
    gebaeude: `assets/ministries/${id}/gebaeude.webp`,
    // ab 0.22.0: ausgebauter Look je Stufe (Dateiname aus REGELN.ministryLook); fehlt die Datei, bleibt gebaeude.webp
    gebaeudeLook: (datei) => `assets/ministries/${id}/${datei}.webp`,
    // ab 0.96.0 (Wunsch Lukas: Lichter nachts): leuchtende Fenster je Look (werkzeuge/nachtlichter.py),
    // gebaeude.webp → nacht.webp, gebaeude-10.webp → nacht-10.webp; liegt nachts über der Dunkelheit
    nacht: (look) => `assets/ministries/${id}/${look ? look.replace('gebaeude', 'nacht') : 'nacht'}.webp`,
    // ab 0.83.0 (Kritzel-Kirche): Bild für noch nicht gebaute Gebäude – nur in Events mit skizzen: true (EVENT_BILDER), sonst null
    skizze: EVENT_BILDER[EVENT]?.skizzen ? `${EVENT_BILDER[EVENT].ordner}ministries/${id}/gebaeude-skizze.webp` : null,
    // Hintergrund im Bildfenster der Karte (auch für den Charakter dieses Ministrys)
    hintergrund: `assets/ministries/${id}/hintergrund.webp`,
  }),
  // Pro Mitarbeiter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
  // Figur des Charakters, freigestellt (transparent); steht auf der Karte vor dem Hintergrund seines Ministrys
  mitarbeiter: (id) => `assets/mitarbeiter/${id}.webp`,
  archeWimmel: (name) => `assets/events/arche/wimmel/${name}.webp`, // ab 1.25.0: Wimmelbild (Figuren-Bogen, Boden)
  arche: (name) => `assets/events/arche/ui/${name}.webp`, // ab 1.25.0: Arche-Quests, gerendert mit werkzeuge/arche/
  eventUi: (bilder, name) => `assets/events/${bilder}/ui/${name}.webp`, // ab 1.31.0: Quest-Bilder je Event (arche, babel)
  himmelfahrtKnopf: 'assets/himmelfahrt/knopf.webp', // ab 1.39.2: gerendert mit werkzeuge/himmelfahrt/knopf.py
  match: (name) => `assets/match/${name}.webp`, // ab 1.26.0: Match-Spiel, gerendert mit werkzeuge/match/bilder.py
  matchNetz: (name) => `assets/match/${name}.bin`, // 3D-Modelle fürs Match-Spiel aus werkzeuge/match/netz.py
  heiligenacht: (name) => `assets/heiligenacht/${name}.webp`, // ab 1.24.0: gerendert mit werkzeuge/heiligenacht/
  // Figur des Charakters in der Spielwelt (ab 0.11.0-4), flacher Cartoon-Stil wie Wiese, Weg und Gebäude.
  // Fehlt die Datei, steht dort die gemalte Figur von der Karte.
  mitarbeiterWelt: (id) => `assets/mitarbeiter/welt/${id}.webp`,
  // Full-Art epischer Karten (ab 0.32.0): Bild über die ganze Karte, 756 × 1285 wie der Kartenrahmen (design/elemente.css → .selten-episch)
  mitarbeiterFullart: (id) => `assets/mitarbeiter/${id}-fullart.webp`,
  ministryFullart: (id) => `assets/ministries/${id}/fullart.webp`, // ab 1.12.0: epische Ministry-Karte (Jüngerschaftsschule)
  raetselJuenger: 'assets/ui/juenger.webp', // ab 1.12.0: Spielfigur im Jünger-Rätsel (256 × 256)
  // ab 0.53.0: Effekt-Ebenen der legendären Karte (Canva, transparent; Bewegung in elemente-07b-legendaer.css)
  legendaer: { kranz: 'assets/karten/legendaer-kranz.webp', staub: 'assets/karten/legendaer-staub.webp', holo: 'assets/karten/legendaer-holo.webp' },
  // Vorläufige Bilder (ab 0.20.0): Solange die eigenen Canva-Bilder der neuen Charaktere fehlen
  // (assets/mitarbeiter/<id>.webp und assets/mitarbeiter/welt/<id>.webp), steht dort das Bild dieses Charakters.
  // Liegt die eigene Datei da, wird sie automatisch genommen. Seit 0.20.0 haben alle eigene Bilder → leer.
  mitarbeiterVorlaeufig: {},
  // Kartenrahmen aus Canva (art = 'charakter' …, stufe = Seltenheit aus js/inhalte/regeln.js)
  // ab 1.32.1: „Sehr Selten“ und „Ultra Selten“ haben für Ministries keine eigene Datei, sie nehmen den Rahmen der Charaktere
  // (gleiches Bild; spart Download und Bildspeicher auf dem Handy)
  karte: (art, stufe) => `assets/karten/${art === 'ministry' && (stufe === 'sehrSelten' || stufe === 'ultraSelten') ? 'charakter' : art}-${stufe}.webp`,
  // Hintergrund im Bildfenster einer seltenen Karte ohne eigenes Ministry (ab 0.8.0-3, z. B. Maria),
  // stufe = Seltenheit, z. B. assets/karten/hintergrund-selten.webp
  // Ab 0.20.0: assets/karten/hintergrund-ultraSelten.webp (Lava, Canva); fehlt sie,
  // zeigt das Bildfenster die Lava aus CSS (design/elemente.css → .selten-ultraSelten).
  kartenHintergrund: (stufe) => `assets/karten/hintergrund-${stufe}.webp`,
  // ab 0.83.0 (Kritzel-Kalle): eigener Rahmen und Karten-Hintergrund für einzelne Charaktere (design/aussehen.js)
  karteEigen: (name) => `assets/karten/eigen-${name}.webp`,
  kartenHintergrundEigen: (id) => `assets/karten/hintergrund-${id}.webp`,
  // Vorläufige Kartenrahmen (ab 0.20.0): Eintrag { 'art-stufe': 'ersatzStufe' } nimmt einen anderen Rahmen und färbt ihn
  // per CSS (.rahmen-ersatz). Ab 0.26.0 leer: charakter-ultraSelten.webp kommt aus Canva (Wunsch Lukas).
  kartenRahmenVorlaeufig: {},
  // Spielwelt: Hintergrundbild (wird in design/thema.css als --welt-bild gesetzt)
  // und Leben darüber (Wolken, Schmetterlinge, siehe design/leben.js)
  welt: {
    wiese: 'assets/welt/wiese.webp', // Grundtextur der Spielwelt (ab 0.9.0-10), nahtlose Kachel
    weg: 'assets/welt/weg.webp', // nahtlose Kachel für den Sandweg
    // ab 0.60.0 null statt Pfad (Dateien gibt es noch nicht → sonst 404-Anfragen); Platzhalter aus design/leben.js.
    // Mit Bild: 'assets/welt/wolke.png' bzw. 'assets/welt/schmetterling.png'
    wolke: null,
    schmetterling: null,
    flieger: 'assets/welt/flieger.webp', // ab 1.32.1: Missionsflieger in der Luft (Gabe „Rückenwind“), 3D-Baukasten, schaut nach rechts
    karren: 'assets/welt/karren.webp', // Bibel-Karren auf dem Weg (ab 0.15.0), Cartoon-Stil, freigestellt
  },
  // ab 0.33.0 (Vogel-Update, Wunsch Lukas): ein Bild pro Vogelart (Schlüssel = id aus js/inhalte/voegel.js), 240 × 200,
  // transparent, flacher Cartoon-Stil mit dunkler Kontur, Seitenansicht im Flug, schaut nach rechts.
  // Fehlt eine Datei, zeichnet design/voegel.js eine Silhouette.
  vogel: (id) => `assets/welt/voegel/${id}.webp`,
  // ab 0.63.0: Vogelkunde-Buch (Canva, Aquarell): Einband, Papierseite, Deko (Feder, Lupe, Siegel-Stempel)
  vogelbuch: {
    einband: 'assets/vogelbuch/einband.webp', seite: 'assets/vogelbuch/seite.webp',
    feder: 'assets/vogelbuch/deko-feder.webp', lupe: 'assets/vogelbuch/deko-lupe.webp', siegel: 'assets/vogelbuch/deko-siegel.webp',
  },
  // ab 0.27.0 (Designupdate Teil 1): Szenen in der Spielwelt (design/szenen.js). Teile einer Figur haben dieselbe
  // Leinwand (Teil an seiner Stelle, Rest transparent); fehlt eine Datei, zeichnet design/szenen.js einen Ersatz
  szenen: {
    koerbe: 'assets/szenen/brot-koerbe.webp',
    baeckerKoerper: 'assets/szenen/baecker-koerper.webp',
    baeckerArm: 'assets/szenen/baecker-arm.webp',
    taubeSitzt: 'assets/szenen/taube-sitzt.webp',
    taubeFliegt: 'assets/szenen/taube-fliegt.webp',
    passant: (id) => `assets/szenen/passant-${id}.webp`,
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
    weihnachtsbaum: 'assets/deko/weihnachtsbaum.webp', // ab 0.24.0 (Wunsch Lukas, dauerhaft): Weihnachtsbaum, Cartoon
  },
  // Erfolge: ein Symbol pro Erfolg (id aus js/inhalte/erfolge.js) und eine Medaille pro Rang
  // (holz, bronze, silber, gold, holo – siehe MEDAILLEN in design/aussehen.js)
  erfolge: {
    symbol: (id) => `assets/erfolge/symbol-${id}.webp`,
    medaille: (art) => `assets/erfolge/medaille-${art}.webp`,
    // Erfolge mit eigener Symbol-Datei (ab 0.33.0 + eventTop10, prestige, quests, voegel); „karten“ nutzt das Karten-Symbol.
    // Werden beim Start im Leerlauf vorgeladen (vorladePfade), zusammen mit den Medaillen.
    mitSymbol: ['boni', 'charakter', 'ministry', 'rang', 'eventTop10', 'prestige', 'quests', 'voegel'],
    medaillen: ['holz', 'bronze', 'silber', 'gold', 'holo'],
  },
  // Truhen im Shop (ab 0.8.0), eine Datei pro Truhe (id aus js/inhalte/truhen.js), z. B. assets/truhen/holz.webp,
  // Kollekten-Korb (ab 0.8.0-2): assets/truhen/korb.webp
  truhen: (id) => `assets/truhen/${id}.webp`,
  // Booster-Pack (ab 0.75.0, Canva, Aquarell wie die Truhen): assets/booster/<id>.webp, 383 × 720, id aus js/inhalte/booster.js
  booster: (id) => `assets/booster/${id}.webp`,
  // Vorläufige Truhenbilder (id → Bild einer anderen Truhe), solange die eigene Datei fehlt. Seit 0.20.0 leer (bronze.webp da).
  truhenVorlaeufig: {},
  // Quest-Symbole (ab 0.19.0, Canva, Menü-Icon-Stil): assets/ui/quest-<art>.webp, art aus js/inhalte/quests.js.
  // Segen und Spenden nutzen ihre normalen Symbole (design/aussehen.js → QUEST_SYMBOLE).
  quest: (art) => `assets/ui/quest-${art}.webp`,
  // Deko am Wegrand
  // Deko in der Spielwelt (ab 0.9.0-10): Bilder in assets/deko/, eingetragen in design/deko.js
  deko: (datei) => 'assets/deko/' + datei,
  // Events (ab 0.24.0): Menü-Symbole (Stern, Event-Knopf, Kalender, Eventseite) und Deko der Event-Welt (design/eventwelt.js)
  event: {
    stern: 'assets/ui/stern.webp',
    knopf: 'assets/ui/event.webp',
    kalender: 'assets/ui/kalender.webp',
    info: 'assets/ui/event-info.webp',
    geschenk: 'assets/truhen/geschenk.webp',
    // ab 0.24.1 (Eventseite neu, Canva): Banner hinter dem Titel, Platz-Symbole der Belohnungen, Schneehaube der Leisten
    banner: 'assets/ui/event-banner.webp',
    platz: (art) => `assets/ui/platz-${art}.webp`,   // gold, silber, bronze, medaille
    schneehaube: 'assets/ui/schneehaube.webp',
    deko: (name) => `assets/deko/${name}.webp`,
    // Lichterketten der Event-Gebäude (werkzeuge/lichterketten.py), teil 'a' oder 'b' (leuchten abwechselnd)
    knopfVon: (bilder) => `assets/events/${bilder}/ui/event.webp`, // ab 0.50.0: eigener Event-Knopf im normalen Spiel
    lichter: (bilder, gebaeude, teil) => `assets/events/${bilder}/lichter/${gebaeude}-${teil}.webp`,
  },
});

// Bilder aus dem CSS (thema.css: --wiese-bild, --sprechblase-bild) bei aktivem Event ebenfalls umstellen
if (EVENT_BILDER[EVENT]?.dateien.length && globalThis.document) {
  const stil = document.documentElement.style;
  // ab 0.33.0: volle Adresse – ein relativer Pfad wird sonst vom Ordner der CSS-Datei (design/) aus gesucht (404 im Event)
  const voll = (pfad) => new URL(pfad, document.baseURI).href;
  stil.setProperty('--wiese-bild', `url("${voll(ASSETS.welt.wiese)}")`);
  stil.setProperty('--sprechblase-bild', `url("${voll(ASSETS.sprechblase)}")`);
}

function attr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Bilder, die sich in dieser Sitzung nicht laden ließen (fehlende Datei). Für sie gibt es gleich
// den Platzhalter, statt sie bei jedem Neuzeichnen wieder anzufragen (ab 0.7.0).
if (!globalThis.__idlechurchFehlendeBilder) globalThis.__idlechurchFehlendeBilder = new Set(); // ab 0.40.3 ohne ||= (iOS 13/14)
const FEHLEND = globalThis.__idlechurchFehlendeBilder;

// Bild mit Platzhalter: lädt die Datei nicht, wird der Platzhalter eingesetzt (und gemerkt).
// decoding="async": große Bilder werden im Hintergrund entpackt, das Spiel ruckelt nicht.
export function bild(pfad, platzhalter, klasse = '') {
  if (!pfad || FEHLEND.has(pfad)) return platzhalter; // ab 0.60.0: kein Pfad (Bild noch nicht da) = gleich Platzhalter
  return `<img class="asset ${klasse}" src="${attr(pfad)}" alt="" draggable="false" decoding="async"`
    + ` data-ersatz="${attr(platzhalter)}">`;
}

// ab 1.17.2 (Hotfix iPhone-Abstürze, Go Lukas; Messung Claude: Charakter-Menü ≈ 72 MB entpackte Kartenbilder für 72-px-Kacheln):
// Kleine Kopien der Kartenbilder für die Kacheln der Sammlung (assets/vorschau/…, erzeugt von werkzeuge/vorschau.py, npm run vorschau).
// Nur diese Bildarten haben eine Vorschau: Ministry-Hintergrund und -Gebäude, Charakter-Figur (ohne Full-Art), Karten-Hintergrund.
const VORSCHAU_MUSTER = /^assets\/(ministries\/[^/]+\/(hintergrund|gebaeude[^/]*)|mitarbeiter\/(?![^/]*-fullart)[^/]+|karten\/hintergrund-[^/]+)\.webp$/;
export function vorschauPfad(pfad) {
  return VORSCHAU_MUSTER.test(pfad || '') ? pfad.replace(/^assets\//, 'assets/vorschau/') : null;
}
// Wie bild(), aber mit der kleinen Kopie; fehlt sie, kommt das volle Bild, fehlt auch das, der Platzhalter
export function bildKlein(pfad, platzhalter, klasse = '') {
  const voll = bild(pfad, platzhalter, klasse);
  const klein = vorschauPfad(pfad);
  return klein && pfad && !FEHLEND.has(pfad) ? bild(klein, voll, klasse) : voll;
}

// ab 0.22.1 (Sicherheits-Check): statt onerror="…" im HTML (verbietet die Content-Security-Policy)
// fängt ein einziger Zuhörer Ladefehler aller Bilder mit Platzhalter ab (Fehler-Ereignisse steigen nicht auf,
// deshalb in der Einfang-Phase).
if (typeof document !== 'undefined' && !globalThis.__idlechurchBildFehler) {
  globalThis.__idlechurchBildFehler = true;
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.ersatz === undefined || !img.isConnected) return;
    FEHLEND.add(img.getAttribute('src'));
    img.outerHTML = img.dataset.ersatz;
  }, true);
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
export function vorladePfade({ ministries = [], charaktere = [], truhen = [], seltenheiten = [], looks = [], voegel = [], eventDeko = [], flieger = false }) {
  // ab 0.22.0 (Wunsch Lukas: Ladezeit der Kartenübersicht): erst alles, was die Übersicht (Ministries/Charaktere) zeigt,
  // mit Vorrang – Rahmen, dann Hintergrund + Gebäude je Ministry (vorher fehlten die Gebäude), dann die Figuren
  const vorrang = [];
  for (const st of seltenheiten) vorrang.push(...new Set([ASSETS.karte('ministry', st), ASSETS.karte('charakter', st)])); // ab 1.32.1 ohne doppelte (geteilte Rahmen)
  for (const id of ministries) vorrang.push(ASSETS.ministry(id).hintergrund, ASSETS.ministry(id).gebaeude);
  for (const id of charaktere) vorrang.push(ASSETS.mitarbeiter(id));
  for (const st of seltenheiten) vorrang.push(ASSETS.kartenHintergrund(st));
  vorrang.push(ASSETS.symbole.level);
  const rest = [];
  // ab 0.22.0: Gebäude im neuen Look (REGELN.ministryLook) – nur ab Lv. 10 sichtbar, daher ohne Vorrang
  for (const id of ministries) for (const datei of looks) rest.push(ASSETS.ministry(id).gebaeudeLook(datei));
  // ab 0.96.0: Fensterlicht für die Nacht (je Grund-Look und ausgebautem Look)
  for (const id of ministries) for (const datei of [null, ...looks]) rest.push(ASSETS.ministry(id).nacht(datei));
  for (const id of truhen) rest.push(ASSETS.truhen(id));
  rest.push(ASSETS.symbole.karte, ASSETS.symbole.segen, ASSETS.symbole.spenden, ASSETS.symbole.reroll, ASSETS.symbole.hinweisPfeil); // Pfeil ab 0.33.0
  // ab 0.33.0: Erfolge-Fenster (Symbole + Medaillen), damit beim ersten Öffnen nichts nachlädt
  rest.push(...ASSETS.erfolge.mitSymbol.map(ASSETS.erfolge.symbol), ...ASSETS.erfolge.medaillen.map(ASSETS.erfolge.medaille));
  rest.push(...Object.values(ASSETS.vogelbuch)); // ab 0.63.0: Vogelkunde-Buch
  // ab 0.21.0: Marktplatz und seine Deko; ab 0.33.0 die Vogelarten (fliegen erst später los – vorher geladen, damit kein Bild fehlt)
  rest.push(...Object.values(ASSETS.markt), ...voegel.map(ASSETS.vogel), ...Object.values(ASSETS.marktDeko));
  // ab 0.27.0: Szenen-Bilder (Brot-Szene, Passanten)
  const S = ASSETS.szenen;
  rest.push(S.koerbe, S.baeckerKoerper, S.baeckerArm, S.taubeSitzt, S.taubeFliegt, ...['auflauf', 'kaffee', 'stuehle', 'gitarre', 'kinderwagen', 'ballons', 'hausmeister', 'rollator', 'pfarrer'].map(S.passant));
  // ab 0.33.0: Winter-Deko der Event-Karte (design/eventwelt.js → eventDekoPfade), solange ein Event läuft – der Wechsel ins Event ist dann sofort fertig
  rest.push(...eventDeko);
  if (flieger) rest.push(ASSETS.welt.flieger); // ab 1.32.1: sonst flögen beim ersten Mal nur die Windstreifen
  const erste = [...new Set(vorrang)];
  return { vorrang: erste, rest: [...new Set(rest)].filter((p) => !erste.includes(p)) };
}
