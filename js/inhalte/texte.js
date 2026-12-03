// INHALT: alle Texte, die im Spiel sichtbar sind.
// Nur hier Texte ändern, nirgends sonst.
import { REGELN } from './regeln.js';
const TEMPO_X = REGELN.tempoFaktor; // ab 0.20.0: Tempo-Faktor aus den Regeln, nicht fest im Text

// Zahl mit Komma, höchstens 2 Nachkommastellen (ab 0.35.0, Prüfungen/Gaben): 1.5 → „1,5“
const komma = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

// Dauer in Minuten als Text, z. B. 180 → „3 h“, 160 → „2 h 40 min“, 45 → „45 min“ (ab 0.9.0-6)
const dauerText = (minuten) => {
  const h = Math.floor(minuten / 60), m = Math.round(minuten % 60);
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
};
// Countdown-Uhr über König David (ab 0.9.0-6): ab 1 h „2:41 h“, darunter „41:05“
const uhrText = (sek) => {
  const s = Math.max(0, Math.ceil(sek));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')} h` : `${m}:${String(r).padStart(2, '0')}`;
};

export const TEXTE = {
  // ab 0.36.0 (Aufräum-Analyse B12): das Spiel wurde in einem anderen Tab/Fenster geöffnet. Vorschlag Claude.
  tab: {
    titel: 'Spiel ist woanders offen',
    text: 'Du spielst gerade in einem anderen Fenster. Hier ist das Spiel pausiert, damit nichts verloren geht.',
    knopf: 'Hier weiterspielen',
  },
  // ab 0.36.0 (Aufräum-Analyse B11): Hinweis, wenn das Spiel wegen eines Fehlers hängt. Vorschlag Claude.
  fehler: {
    titel: 'Hoppla!',
    text: 'Da ist etwas schiefgelaufen. Lade das Spiel neu – dein Spielstand ist gespeichert.',
    knopf: 'Neu laden',
  },
  // Meldung nach einem automatischen Update (ab 0.19.3, Wunsch Lukas)
  update: {
    titel: 'Update installiert!',
    text: (version) => `Neu: Version ${version.replace(/-\d+$/, '')}`, // „0.19.3-1“ → „0.19.3“
    knopf: 'OK', // ab 0.26.0: Meldung bleibt, bis man auf OK tippt
    // ab 0.26.0: Stichpunkte pro Version (Schlüssel = Version ohne „-n“). Vorschlag Claude, Lukas passt an.
    neuigkeiten: {
      '0.35.2': [ // Vorschlag Claude (Hotfix aus der Aufräum-Analyse)
        'Updates kommen jetzt zuverlässiger an',
        'Dein Adventskalender bleibt erhalten, auch wenn die Uhr am Handy falsch steht',
        'Die Belohnung der Event-Rangliste kannst du bis 31.12. abholen',
      ],
      '0.35.1': [ // Vorschlag Claude; enthält 0.35.0 mit (war nachts nur kurz live, die meisten springen von 0.34.0 hierher)
        'Nach jedem Neuanfang wählst du deine Ministries und ihre Plätze selbst',
        'Jedes Ministry hat eine eigene Gabe – ein Level-Up verbessert jetzt die Gabe statt Spenden und Tempo (Extra-Sprung bei Level 10, 20, 30)',
        'Ab dem 3. Neuanfang gibt es Prüfungen wie „Spenden halbiert“ – wähle die passenden Ministries dagegen',
        'Josua würfelt jetzt Prüfungen neu',
        'Der Pfarrer gibt 5 statt 10 Segen',
      ],
      '0.35.0': [ // Vorschlag Claude
        'Nach jedem Neuanfang wählst du deine Ministries und ihre Plätze selbst',
        'Jedes Ministry hat jetzt eine eigene Gabe, z. B. mehr Spenden oder günstigeres Bauen',
        'Ab dem 3. Neuanfang gibt es Prüfungen wie „Spenden halbiert“ – wähle die passenden Ministries dagegen',
        'Josua würfelt jetzt Prüfungen neu',
        'Der Pfarrer gibt 5 statt 10 Segen',
      ],
      '0.34.0': [ // Vorschlag Claude
        'Rangliste: Tipp einen Spieler an und sieh dir sein Profil mit den besten Karten an',
        'Deine Spenden stehen oben jetzt viel größer, die Spenden pro Sekunde direkt daneben',
      ],
      '0.33.0': [ // Vorschlag Claude
        'Vogel-Update: 12 Vogelarten zum Antippen und Entdecken',
        'Erfolge: viel mehr Stufen, neue Erfolge und Karten als Belohnung',
        'Karten-Shop neu würfeln und ein Pfeil zu allem, was du abholen kannst',
      ],
      '0.32.0': [ // Vorschlag Claude
        'Neue Seltenheit Episch: Mose und Paulus als Full-Art-Karten',
        'Neue Charaktere: Salomo, Ruth und Josua',
        'Trades: Der Opa auf der Bank und das Kind mit dem Drachen tauschen mit dir',
      ],
      '0.31.0': [ // Vorschlag Claude
        'Passanten stauen sich vor dem Bibel-Karren',
        'Bessere Darstellung auf Android-Handys',
      ],
      '0.30.1': [ // Hotfix: wie 0.30.0 (ohne Feldwege), damit auch Spieler, die 0.30.0 übersprungen haben, die Punkte sehen
        'Ganz oben wartet jetzt ein kleines Dorf mit Teich, Pavillon und Picknickplatz',
        'Zäune und Hecken in der Landschaft',
      ],
      '0.30.0': [ // Vorschlag Claude
        'Ganz oben wartet jetzt ein kleines Dorf mit Teich, Pavillon und Picknickplatz',
        'Zäune und Hecken in der Landschaft',
      ],
      '0.29.0': [ // Vorschlag Claude
        'Passanten laufen jetzt die ganze Straße entlang',
        'Fünf neue Passanten aus der Gemeinde',
        'Der Pfarrer kommt alle 5 Minuten vorbei – antippen bringt 10 Segen',
      ],
      '0.28.0': [ // Vorschlag Claude
        'Zwischen den Ministries ist jetzt mehr los',
        'Neue Nachbarn: Gärtnerin, Opa auf der Bank, Kind mit Drachen',
        'Die Bäcker-Szene kommt jetzt auch ohne AUTO',
      ],
      '0.27.0': [ // Vorschlag Claude (B2 im Update-Auftrag war leer)
        'Auf dem Marktplatz ist jetzt mehr los',
        'Wer länger weg war, wird vom Bäcker begrüßt',
        'Die Straße schlängelt sich bis ganz nach unten',
      ],
      '0.26.0': [
        'Die Straße schlängelt sich jetzt schön durch die Welt',
        'Der Pass hat ein neues Aussehen',
        'Ultra-seltene Karten haben einen eigenen Rahmen',
      ],
    },
    // Stichpunkte für eine Version (ohne Hotfix-Zähler); leer, wenn es keine gibt.
    punkteFuer(version) {
      return (this.neuigkeiten[String(version || '').replace(/-\d+$/, '')]) || [];
    },
  },
  // Quest mit Quest-Truhe über der unteren Leiste (ab 0.19.0). Titel von Lukas.
  quests: {
    titel: {
      stufen: 'Baue Ministries aus',
      charakterLevel: 'Verbessere Charakter-Karten',
      ministryLevel: 'Verbessere Ministry-Karten',
      segen: 'Sammel Segen',
      spenden: 'Sammel Spenden',
      truhen: 'Öffne Truhen',
      karren: 'Leere den Karren',
    },
    stand: (stand, ziel) => `${stand}/${ziel}`,
    fertig: 'Öffnen!', // steht im Balken, sobald die Quest geschafft ist
    oeffnen: 'Quest geschafft: Truhe öffnen', // für Vorlese-Hilfen
    belohnung: 'Quest-Truhe geöffnet!',
  },
  // Tempo-Knopf unten rechts in der Spielwelt (ab 0.17.0, Wunsch Lukas). Auf dem Knopf steht nur die Restzeit.
  tempo: {
    knopf: `Tempo ×${TEMPO_X}: alle Ministries 1 Minute ${TEMPO_X}-mal so schnell`, // für Vorlese-Hilfen
    faktorLabel: `×${TEMPO_X}`, // ab 0.21.0: Label auf dem Knopf, solange er bereit ist (Wunsch Lukas)
    rest: uhrText, // Countdown auf dem Knopf, solange das Tempo läuft
    aktiv: (sek) => `Tempo ×${TEMPO_X} läuft noch ${uhrText(sek)}`,
    abklingen: (sek) => `Tempo ×${TEMPO_X} wieder bereit in ${uhrText(sek)}`,
  },
  // Feedback-Button (ab 0.23.0, Wunsch Lukas: kurz halten). „Danke!“ von Lukas, übrige Texte Vorschlag Claude.
  feedback: {
    knopf: 'Feedback', // für Vorlese-Hilfen am Symbol
    titel: 'Feedback',
    bug: 'Bug',
    wunsch: 'Wunsch',
    platzhalter: 'Was ist los?',
    senden: 'Senden',
    sendet: 'Sendet …',
    danke: 'Danke!',
    fehler: 'Hat nicht geklappt. Nochmal?',
    zuOft: 'Zu viel auf einmal. Später nochmal.',
    schliessen: 'Schließen',
  },
  // Pass „Die gute Rase“ (ab 0.23.0). Titel von Lukas (mit a, gewollt!); übrige Texte Vorschlag Claude (Lukas: „mach“).
  pass: {
    titel: 'Die gute Rase',
    knopf: 'Die gute Rase öffnen', // für Vorlese-Hilfen am Symbol
    abholbar: (n) => `${n} Belohnung${n === 1 ? '' : 'en'} abholen`, // für Vorlese-Hilfen an der roten Zahl
    endetIn: (tage, std) => (tage > 0 ? `Endet in ${tage} T ${std} Std` : `Endet in ${std} Std`),
    xpName: 'Pass-XP',
    stufe: (n) => `Stufe ${n}`,
    stand: (xp, noetig) => `${xp}/${noetig} Pass-XP`,
    alles: 'Alle Stufen geschafft!',
    abholen: 'Abholen!',
    abgeholt: 'Abgeholt',
    // Sprechblase beim Antippen des Fortschrittsbalkens: wofür es Pass-XP gibt
    quellenTitel: 'So bekommst du Pass-XP:',
    quellen: (xp) => [
      `Truhe öffnen: +${xp.truhe}`,
      `Kollekten-Korb: +${xp.korb}`,
      `Quest-Truhe: +${xp.questTruhe}`,
      `Karte verbessern: +${xp.karteVerbessert}`,
      `Prestige: +${xp.prestige}`,
      `Bonus erreichen: +${xp.bonus} (max. ${xp.bonusMaxProLauf} pro Prestige)`,
    ],
    // Belohnungen auf den Stufen
    segen: (n) => `${n} Segen`,
    spenden: (min) => `${min} Min. Spenden`,
    tempo: (faktor, min) => `Tempo ×${faktor} · ${min} Min.`,
    truhe: (name) => name,
    karte: (name, n) => (n === 1 ? name : `${n}× ${name}`),
    // Fenster nach dem Abholen
    belohnung: (n) => `Stufe ${n} abgeholt!`,
    tempoGestartet: (faktor, min) => `Tempo ×${faktor} läuft ${min} Minuten!`,
    tempoLaeuft: (faktor, sek) => `Pass-Tempo ×${faktor} läuft noch ${uhrText(sek)}`,
    tempoKurz: (faktor, sek) => `×${faktor} ${uhrText(sek)}`, // unter dem Pass-Symbol
    flug: (faktor) => `Tempo ×${faktor}!`,
    schliessen: 'Schließen',
  },
  waehrung: {
    spenden: 'Spenden',
    segen: 'Segen',
    prestige: 'Prestige', // Zähler oben im Kopf
    // ab 0.16.0: kurze Sprechblase beim Antippen der Symbole oben, die kein eigenes Fenster öffnen
    namen: { segen: 'Segen' },
  },
  proSekunde: (wert) => `+${wert}/s`,

  leiste: {
    karten: 'Karten',
    ministries: 'Ministries', // ab 0.21.0 (Wunsch Lukas): zwei Knöpfe statt „Karten“
    charaktere: 'Charaktere',
    shop: 'Shop',
    erfolge: 'Erfolge',
    einstellungen: 'Einstellungen',
    gratis: 'GRATIS!', // ab 0.20.0, Wunsch Lukas: Abzeichen über dem Shop-Symbol, wenn der Kollekten-Korb bereit ist
  },

  welt: {
    bauen: 'BAUEN!',
    plusEins: '+1',
    max: 'MAX',
    maxAnzahl: (n) => `+${n}`,
    nichtsKaufbar: '–',
    stufe: (n) => `Stufe ${n}`,
    nochNichtGebaut: 'Noch nicht gebaut',
    einsammeln: 'Einsammeln!',
    auto: 'AUTO',
    figurLevel: (n) => `LVL ${n}`,
    // Charakter-Bereich unter dem ersten Ministry (ab 0.9.0-6, König David)
    zeitSegenUhr: uhrText,
    zeitSegenBereit: (n) => `+${n}`, // Zahl in der Segen-Blase über dem Kopf
    zeitSegenEinsammeln: (name, n) => `${n} Segen von ${name} einsammeln`, // für Vorlese-Hilfen
    zeitKartenEinsammeln: (name, n) => (n === 1 ? `1 Karte von ${name} einsammeln` : `${n} Karten von ${name} einsammeln`), // ab 0.10.0-4, Daniel
    zeitSpendenEinsammeln: (name, betrag) => `${betrag} Spenden von ${name} einsammeln`, // ab 0.18.0, Timotheus
    karrenEinsammeln: 'Bibel-Karren einsammeln', // ab 0.15.0, für Vorlese-Hilfen
    karrenStau: 'Ey was macht denn dieser Karren hier!', // ab 0.31.0 (Lukas, wörtlich): Sprechblase des ersten Passanten im Stau vor dem Karren
    // ab 0.33.0: Hinweis-Pfeil zu Abholbarem (nur für Vorlese-Hilfen, Vorschlag Claude)
    hinweisPfeilOben: 'Nach oben: dort gibt es etwas abzuholen',
    hinweisPfeilUnten: 'Nach unten: dort gibt es etwas abzuholen',
    // Eva auf dem Marktplatz (ab 0.21.0): Restzeit über ihr, Texte für Vorlese-Hilfen
    evaUhr: uhrText,
    evaBereit: (name, x) => `${name} antippen: alle Ministries ×${x} schneller`,
    evaAktiv: (name, sek) => `${name}: Tempo läuft noch ${uhrText(sek)}`,
    evaAbklingen: (name, sek) => `${name} wieder bereit in ${uhrText(sek)}`,
    // Paulus auf dem Marktplatz (ab 0.32.0): Bestätigung vor der Missionsreise (Vorschlag Claude), Schild mit Restzeit, Vorlese-Hilfen
    paulusFrage: (stunden) => `Auf Missionsreise schicken? (${dauerText(stunden * 60)}, kein Baukosten-Bonus solange)`,
    paulusJa: 'Ja',
    paulusNein: 'Nein',
    paulusUhr: uhrText,
    paulusDa: (name) => `${name}: auf Missionsreise schicken`,
    paulusUnterwegs: (name, sek) => `${name} ist auf Missionsreise, zurück in ${uhrText(sek)}`,
    paulusZurueck: (name) => `${name} ist zurück: Belohnung abholen`,
    // Mose am Dorfrand (ab 0.32.0): Manna antippen (Vorlese-Hilfen, Vorschlag Claude) und Sprechblase (Wunsch Lukas, wörtlich)
    mannaEinsammeln: (name) => `Manna bei ${name} einsammeln`,
    mose: (name) => `${name}: Karte ansehen`,
    moseBlase: 'Der Mensch lebt nicht vom Brot allein, sondern von allem, was aus dem Mund des Herrn hervorgeht.',
    // Ruth im Dorfrand (ab 0.32.0, Vorschlag Claude): Vorrat über ihr, Abklingzeit als Uhr, Vorlese-Hilfen
    ruthVorrat: (betrag) => `+${betrag}`,
    ruthUhr: uhrText,
    ruthAbholen: (name, betrag) => `${betrag} Spenden von ${name} abholen`,
    ruthSammelt: (name) => `${name} sammelt mit, was du von Hand einsammelst`,
    ruthAbklingen: (name, sek) => `${name} sammelt wieder in ${uhrText(sek)}`,
    // Sprechblase über Paulus (Wunsch Lukas, wörtlich)
    paulusBlase: 'Denn den Salat zum Abendessen, den ich mir vorgenommen habe, den esse ich nicht; sondern die Familienpizza, die ich eigentlich nicht wollte, die bestelle ich.',
  },

  flug: {
    bonus: 'BONUS ×2!',
    tempo: `TEMPO ×${TEMPO_X}!`, // ab 0.17.0, über jedem gebauten Ministry beim Antippen des Tempo-Knopfs
    eva: (x) => `EVA ×${x}!`, // ab 0.21.0 (Vorschlag Claude), über jedem gebauten Ministry beim Antippen von Eva
    segen: (n) => `+${n} Segen`,
    karte: (n) => (n === 1 ? '+1 Karte' : `+${n} Karten`), // Karte beim Bonus (ab 0.8.0)
    neueKarte: 'Neue Karte!', // Hinweis oben, wenn Daniel/Abraham eine neue Karte bringt (ab 0.10.0-4, Text ab 0.16.0)
  },

  karte: {
    // Tabelle auf der Ministry-Karte (ab 0.18.0, Wunsch Lukas): immer diese 4 Zeilen in dieser Reihenfolge
    tabelleSpendenProDurchlauf: 'Spenden pro Durchlauf',
    tabelleGeschwindigkeit: 'Aktuelle Geschwindigkeit',
    tabelleProSekunde: 'Aktuelle Spenden pro Sekunde',
    tabelleKartenBonus: 'Gabe durch Kartenlevel', // ab 0.35.1 (vorher „Bonus durch Kartenlevel“)
    leer: '–', // Wert, wenn das Ministry gerade nicht im Durchlauf ist
    // Fortschrittsbalken unten auf der Ministry-Karte (ab 0.22.0): Text Lukas; 'rahmen' und 'fertig' Vorschlag Claude
    fortschrittLook: 'Neuer Look und Rahmen',
    fortschrittRahmen: 'Neuer Rahmen',
    fortschrittFertig: 'Neuer Look und Rahmen freigeschaltet',
    fortschrittZiel: (level) => `Lv. ${level}`,
    bonusSpenden: (x) => `Spenden ×${x}`,
    bonusTempo: (x) => `Tempo ×${x}`,
    keinBonus: '–',
    spendenProDurchlauf: 'Spenden pro Durchlauf',
    gesamtbonus: (x) => `×${x}`, // Gesamtbonus vor der Spenden-Summe (ab 0.8.0-5)
    geschwindigkeit: 'Geschwindigkeit', // ab 0.7.0 statt „Dauer eines Durchlaufs“ (Lukas, 28.11.2026)
    proSekunde: 'Spenden pro Sekunde',
    faktor: (x) => `×${x}`,
    schliessen: 'Schließen',
    nichtImLauf: 'In diesem Lauf nicht dabei',
  },

  level: {
    naechstes: 'Nächstes Level',
    bringt: (n) => `Level ${n} bringt`,
    prestigeAnim: 'NEUER ANFANG!', // ab 0.21.0, Wunsch Lukas: Schriftzug in der Prestige-Animation
    levelHoch: (n) => `LEVEL ${n}!`, // ab 0.20.0, Wunsch Lukas: Schriftzug beim Aufsteigen einer Karte
    ertrag: (x) => `Spenden pro Durchlauf ×${x}`,
    geschwindigkeit: (x) => `Geschwindigkeit ×${x}`,
    hoechstes: 'Höchstes Level erreicht',
    // Kartenbalken (ab 0.8.0): Level steigen mit gesammelten Karten
    kartenFortschritt: (hast, brauchst) => `${hast}/${brauchst} Karten für das nächste Level`,
    kartenGesammelt: (n) => `${n} Karten gesammelt`,
    aufsteigen: 'Level up!',
    kartenWoher: 'Karten gibt es durch Prestige, aus Truhen im Shop und manchmal bei einem Bonus',
    // Seltene Karten (ab 0.8.0-3, z. B. Maria)
    alle: (x) => `Spenden aller Ministries ×${x}`,
    kartenWoherSelten: (name) => `Karten von ${name} gibt es nur mit Glück aus Eisen-, Bronze- und Silbertruhe, dem Kollekten-Korb oder von Abraham`, // ab 0.20.0 mit Bronzetruhe
    // ab 0.24.0 (Event-Charaktere) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    kartenWoherEvent: (name, laeuft) => (laeuft ? `Karten von ${name} gibt es nur während des Weihnachts-Events: aus allen Truhen, der Weihnachts-Truhe und dem Adventskalender` : `Karten von ${name} gab es nur während des Weihnachts-Events`),
    kartenWoherSehrSelten: (name) => `Karten von ${name} gibt es nur mit Glück aus Bronze- und Silbertruhe`, // ab 0.15.0, ab 0.20.0 mit Bronzetruhe
    kartenWoherUltraSelten: (name) => `Karten von ${name} gibt es nur mit viel Glück aus der Silbertruhe oder beim Prestige`, // ab 0.20.0 (Vorschlag Claude)
    kartenWoherEpisch: (name) => `Karten von ${name} gibt es nur mit sehr viel Glück aus der Silbertruhe (sicher in jeder 10.) und manchmal im Karten-Shop`, // ab 0.32.0 (Vorschlag Claude)
    manna: (segen, minuten, karten) => `Manna: ${segen[0]}–${segen[1]} Segen, Spenden für ${dauerText(minuten[0])}–${dauerText(minuten[1])} oder ${karten[0]}–${karten[1]} Karten`, // ab 0.32.0, Mose
    einTempo: (name, x) => `Geschwindigkeit ${name} ×${x}`, // ab 0.20.0, Adam/Jona/Gideon/Elia
    alleTempo: (x) => `Geschwindigkeit aller Ministries ×${x}`, // ab 0.20.0, Ester
    // ab 0.24.0 (Weihnachts-Event) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    verstaerkt: (name, x) => `${name} +${x}`,
    offline: (x) => `Offline-Belohnung ×${x}`,
    eva: (minuten, x) => `Tempo ×${x} für ${dauerText(minuten)}`, // ab 0.21.0, Eva
    paulus: (prozent, minuten) => `Baukosten −${prozent} % · Missionsreise ${dauerText(minuten)}`, // ab 0.32.0, Paulus
    ohne: (name, x) => `Spenden aller Ministries ×${x} ohne ${name}`, // ab 0.21.0, Stephanus
    salomo: (prozent) => `Spenden aller Ministries +${prozent} % je verschiedener Karte`, // ab 0.32.0, Salomo
    ruth: (x, minuten) => `Ähren sammeln ×${x}, Abklingzeit ${dauerText(minuten)}`, // ab 0.32.0, Ruth
    einMinistry: (name, x) => `Spenden ${name} ×${x}`, // ab 0.15.0, Lazarus
    zeitSegen: (segen, minuten) => `${segen} Segen alle ${dauerText(minuten)}`, // ab 0.9.0-6
    zeitKarten: (karten, minuten) => `${karten} ${karten === 1 ? 'Karte' : 'Karten'} alle ${dauerText(minuten)}`, // ab 0.10.0-4, Daniel
    zeitSpenden: (hochrechnung, minuten) => `Spenden für ${dauerText(hochrechnung)} alle ${dauerText(minuten)}`, // ab 0.18.0, Timotheus
    kartenWoherGewoehnlich: 'Karten gibt es durch Prestige, aus Truhen im Shop, aus dem Kollekten-Korb und von Daniel', // ab 0.18.0
  },

  // Fähigkeits-Titel der Charaktere (ab 0.32.0), steht auf der Karte über der Fähigkeit. Schlüssel = Charakter-id.
  // Gleiche Fähigkeit = gleicher Titel (Lukas will sie bei neuen Charakteren gezielt wiederverwenden).
  // Titel der alten 25 Charaktere: Vorschlag Claude; mose/salomo/ruth/paulus/josua: Wunsch Lukas (wörtlich).
  faehigkeiten: {
    hanna: 'Treuer Diener', johann: 'Treuer Diener', jonas: 'Treuer Diener', gerda: 'Treuer Diener', // Spenden + Tempo ihres Ministrys
    mia: 'Treuer Diener', lena: 'Treuer Diener', martha: 'Treuer Diener', tim: 'Treuer Diener',
    maria: 'Gnade für alle', // alleMinistries: Spenden aller Ministries
    ester: 'Für eine Zeit wie diese', // alleGeschwindigkeit: Tempo aller Ministries
    david: 'Segensquelle', gabriel: 'Segensquelle', // zeitSegen: Segen nach Zeit
    daniel: 'Sterne zählen', abraham: 'Sterne zählen', // zeitKarten: Karten nach Zeit
    timotheus: 'Kollektenbote', // zeitSpenden: Spenden nach Zeit
    lazarus: 'Stammgast', zachaeus: 'Stammgast', // ministryBonus: Spenden eines Ministrys
    adam: 'Im Gleichschritt', jona: 'Im Gleichschritt', gideon: 'Im Gleichschritt', elia: 'Im Gleichschritt', // geschwindigkeitBonus: Tempo eines Ministrys
    eva: 'Süße Versuchung', // evaBoost: Tempo zum Antippen
    stephanus: 'Stille Zeugen', // alleOhne: Spenden aller Ministries ohne Lobpreis
    josef: 'Stütze der Familie', // mariaBonus: verstärkt Maria
    hirte: 'Nachtwache', // offlineBonus: Offline-Belohnung
    // Neue Charaktere (Wunsch Lukas, wörtlich)
    mose: 'Versorgung in der Wüste',
    salomo: 'Weisheit',
    ruth: 'Ähren sammeln',
    paulus: 'Mission',
    josua: 'Die Verteilung des verheißenen Landes an die Stämme',
  },

  charakter: {
    zustaendig: 'Gehört zu', // steht über dem Ministry-Schildchen (ab 0.18.0 statt „Zuständig für“, ohne „Mitarbeiter“)
    zumMinistry: (ministry) => `${ministry} öffnen`, // für Vorlese-Hilfen
    level: (n) => `Level ${n}`,
    boni: 'Boni',
    ertrag: 'Spenden pro Durchlauf',
    geschwindigkeit: 'Geschwindigkeit',
    faktor: (x) => `×${x}`,
    // Besondere Charaktere ohne eigenes Ministry (ab 0.8.0-3, z. B. Maria)
    alleMinistries: 'alle Ministries',
    alleWirkung: 'Spenden aller Ministries',
    // Segen nach Zeit (ab 0.9.0-6, König David)
    segenBringer: 'bringt Segen',
    zeitSegenWirkung: 'Segen',
    zeitSegenWert: (segen, minuten) => `${segen} alle ${dauerText(minuten)}`,
    zeitSegenNaechster: (sek) => `Nächster Segen in ${uhrText(sek)}`,
    zeitSegenIstBereit: 'Segen ist bereit: über seinem Kopf antippen',
    // Karten nach Zeit (ab 0.10.0-4, Daniel)
    kartenBringer: 'bringt Karten',
    zeitKartenWirkung: 'Gewöhnliche Karten',
    zeitKartenWert: (karten, minuten) => `${karten} alle ${dauerText(minuten)}`,
    zeitKartenNaechster: (sek) => `Nächste Karte in ${uhrText(sek)}`,
    zeitKartenIstBereit: 'Karte ist bereit: über seinem Kopf antippen',
    zeitKartenAusAllen: 'Zufällig aus allen gewöhnlichen Karten, auch aus neuen',
    // Seltene Karten nach Zeit (ab 0.15.0, Abraham)
    zeitKartenWirkungSelten: 'Seltene Karten',
    zeitKartenAusAllenSelten: 'Zufällig aus allen seltenen Karten, auch aus neuen',
    // Bonus auf ein Ministry (ab 0.15.0, Lazarus)
    einWirkung: 'Spenden',
    einWirkungFuer: (name) => `Spenden ${name}`, // ab 0.18.0, Tabellen-Zeile bei Lazarus/Zachäus
    nurInRotation: (name) => `Wirkt, solange ${name} in der Rotation ist`,
    // Bonus auf die Geschwindigkeit (ab 0.20.0, Adam, Jona, Gideon, Elia; Ester auf alle Ministries)
    tempoWirkungFuer: (name) => `Geschwindigkeit ${name}`,
    alleTempoWirkung: 'Geschwindigkeit aller Ministries',
    // ab 0.24.0 (Josef, Hirte) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    verstaerktWirkung: (name) => `Bonus von ${name}`,
    verstaerktBringer: (name) => `Verstärkt ${name}`,
    verstaerktFehlt: (name) => `Wirkt, sobald du ${name} hast.`,
    plus: (x) => `+${x}`,
    offlineWirkung: 'Offline-Belohnung',
    offlineAnteil: 'Offline gibt es',
    offlineBringer: 'Offline-Belohnung',
    prozent: (x) => `${x} %`,
    // Eva (ab 0.21.0): Tempo zum Antippen (Vorschlag Claude)
    evaBringer: 'Tempo zum Antippen',
    evaDauer: 'Dauer',
    evaDauerWert: (minuten) => dauerText(minuten),
    evaFaktor: 'Geschwindigkeit aller Ministries',
    evaAbklingzeit: 'Abklingzeit',
    evaErklaerung: (name) => `${name} auf dem Marktplatz antippen, um das Tempo zu starten`,
    evaIstBereit: 'Bereit: Eva auf dem Marktplatz antippen',
    evaLaeuft: (sek) => `Tempo läuft noch ${uhrText(sek)}`,
    evaWiederBereit: (sek) => `Wieder bereit in ${uhrText(sek)}`,
    // Mose (ab 0.32.0): Manna am Morgen (Vorschlag Claude)
    mannaBringer: 'Manna am Morgen',
    mannaSegen: 'Segen',
    mannaSpenden: 'Spenden',
    mannaKarten: 'Karten',
    mannaSpanne: (min, max) => `${min}–${max}`,
    mannaSpendenWert: (min, max) => `${dauerText(min)}–${dauerText(max)}`,
    mannaErklaerung: (ab, bis) => `Jeden Morgen von ${ab} bis ${bis} Uhr liegt Manna bei Mose: Segen, Spenden und/oder Karten, jeden Tag anders. Danach verfällt es.`,
    mannaIstBereit: 'Manna liegt bereit: bei Mose antippen',
    mannaAbgeholt: 'Heute schon eingesammelt – morgen ab 4 Uhr wieder',
    mannaFrueh: (ab) => `Ab ${ab} Uhr liegt Manna bei Mose`,
    mannaVorbei: 'Das Manna für heute ist verfallen – morgen ab 4 Uhr wieder',
    // Paulus (ab 0.32.0): Mission – Baukosten-Rabatt und Missionsreise (Vorschlag Claude)
    paulusBringer: 'Missionsreise zum Antippen',
    paulusRabatt: 'Baukosten neuer Ministries',
    paulusRabattWert: (prozent) => `−${prozent} %`,
    paulusReise: 'Missionsreise',
    paulusReiseWert: (minuten) => dauerText(minuten),
    paulusBelohnung: 'Segen nach der Reise',
    paulusBelohnungWert: (min, max) => `${min}–${max}`,
    paulusEpisch: 'Stattdessen epische Karte',
    paulusEpischWert: (chance) => `${chance} %`,
    paulusErklaerung: (name) => `${name} auf dem Marktplatz antippen, um ihn auf Missionsreise zu schicken. Solange er unterwegs ist, gibt es keinen Baukosten-Bonus.`,
    paulusIstDa: 'Da: Baukosten-Bonus wirkt',
    paulusIstUnterwegs: (sek) => `Auf Missionsreise, zurück in ${uhrText(sek)}`,
    paulusIstZurueck: (name) => `Zurück: ${name} auf dem Marktplatz antippen`,
    // Salomo (ab 0.32.0, Vorschlag Claude): Spenden aller Ministries nach der Anzahl verschiedener Karten
    salomoBringer: 'Spenden nach Sammlung',
    salomoProKarte: 'Je verschiedener Karte',
    salomoProKarteWert: (prozent) => `+${prozent} %`,
    salomoKarten: 'Verschiedene Karten',
    salomoWirkung: 'Spenden aller Ministries',
    salomoErklaerung: 'Jede neue Karte in der Sammlung erhöht den Bonus, auch offline',
    // Ruth (ab 0.32.0, Vorschlag Claude): sammelt mit, was man von Hand einsammelt
    ruthBringer: 'sammelt Spenden',
    ruthFaktor: 'Von Hand eingesammelt',
    ruthFaktorWert: (x) => `×${x} dazu`,
    ruthAbklingzeit: 'Abklingzeit',
    ruthAbklingWert: (minuten) => dauerText(minuten),
    ruthErklaerung: (name) => `${name} legt von allem, was du von Hand einsammelst (nicht AUTO, nicht offline), noch einmal etwas zur Seite. ${name} im Dorf antippen, um es abzuholen.`,
    ruthVorrat: (betrag) => `Vorrat: ${betrag} Spenden`,
    ruthIstBereit: (name) => `Sammelt: ${name} im Dorf antippen, um abzuholen`,
    ruthWiederBereit: (sek) => `Sammelt wieder in ${uhrText(sek)}`,
    // Josua (ab 0.32.0; ab 0.35.0 neue Fähigkeit, Vorschlag Claude): Prüfungen neu würfeln oder streichen
    josuaBringer: 'Prüfungen würfeln',
    josuaWuerfeln: 'Neu würfeln',
    josuaWuerfelnWert: (n) => `${n}× pro Durchlauf`,
    josuaStreichen: 'Prüfung streichen',
    josuaStreichenWert: (n) => `${n}× pro Durchlauf`,
    josuaErklaerung: 'Nach dem Prestige darfst du auf der Seite „Neuer Durchlauf“ Prüfungen neu würfeln und später auch ganz streichen.',
    josuaNaechster: (level, was) => `Nächster Kartenbonus auf Level ${level}: ${was}`, // Muster Lukas
    josuaStufe: (wuerfeln, streichen) => [wuerfeln ? `${wuerfeln}× neu würfeln` : '', streichen ? `${streichen}× streichen` : ''].filter(Boolean).join(' · '),
    josuaKeinBonus: 'Dieses Level bringt keinen neuen Kartenbonus',
    // Stephanus (ab 0.21.0): Spenden aller Ministries, solange ein Ministry nicht im Durchlauf ist
    ohneWirkung: 'Spenden aller Ministries',
    ohneAktiv: 'Wirkt gerade',
    ja: 'ja',
    nein: 'nein',
    ohneBedingung: (name) => `Wirkt nur, solange ${name} in diesem Durchlauf auf keinem Platz steht`,
    // Spenden nach Zeit (ab 0.18.0, Timotheus)
    spendenBringer: 'bringt Spenden',
    zeitSpendenWirkung: 'Spenden',
    zeitSpendenWert: (hochrechnung, minuten) => `${dauerText(hochrechnung)} alle ${dauerText(minuten)}`,
    zeitSpendenErklaerung: 'So viel, wie alle automatisierten Ministries in dieser Zeit bringen',
    zeitSpendenNaechster: (sek) => `Nächste Spenden in ${uhrText(sek)}`,
    zeitSpendenIstBereit: 'Spenden sind bereit: über seinem Kopf antippen',
    // Tabellen-Zeilen der Charakter-Karten (ab 0.18.0, gleiche Optik wie bei den Ministries)
    tabelleErtrag: 'Spenden pro Durchlauf',
    tabelleGeschwindigkeit: 'Geschwindigkeit',
    schliessen: 'Schließen',
  },

  // Sammelkarten (Ministry- und Charakter-Karten)
  tcg: {
    ministry: 'Ministry',
    mitarbeiter: 'Charakter', // ab 0.18.0 statt „Mitarbeiter“ (Wunsch Lukas)
    levelKurz: 'Lv.',
    nummer: (nr, gesamt) => `${String(nr).padStart(3, '0')}/${String(gesamt).padStart(3, '0')}`,
    kartenBonus: 'Karten-Bonus',
    keinKartenBonus: 'Noch kein Bonus',
  },
  seltenheit: {
    gewoehnlich: 'Gewöhnlich',
    selten: 'Selten',
    sehrSelten: 'Sehr Selten', // ab 0.15.0
    ultraSelten: 'Ultra Selten', // ab 0.20.0 (Wunsch Lukas)
    episch: 'Episch', // ab 0.32.0 (Wunsch Lukas)
  },

  navigation: {
    zurueckZu: (ziel) => ziel, // Beschriftung des Zurück-Knopfs, z. B. „Karten“ (Pfeil kommt aus dem Design)
  },

  sammlung: {
    titel: 'Karten',
    ministryKarten: 'Ministry-Karten',
    charakterKarten: 'Charakter-Karten',
    // Sortieren und Auf-/Zuklappen (ab 0.10.0-8)
    sortieren: 'Sortieren',
    sortierung: { level: 'Level', seltenheit: 'Seltenheit', nummer: 'Nummer' },
    richtung: { auf: 'aufsteigend', ab: 'absteigend' }, // für Vorlese-Hilfen am Sortier-Knopf
    filtern: 'Filter', // ab 0.19.2 (Wunsch Lukas)
    filter: { verbesserbar: 'Verbesserbar', live: 'Aktuell live' },
    aufklappen: 'Aufklappen',
    zuklappen: 'Zuklappen',
    anzahl: (frei, gesamt) => `${frei}/${gesamt}`,
    level: (n) => `Lv. ${n}`,
    verbesserbar: 'Genug Karten für das nächste Level', // für Vorlese-Hilfen am Abzeichen
    karten: (hast, brauchst) => `${hast}/${brauchst}`, // kleiner Kartenbalken unter der Karte
    kartenMax: (hast) => `${hast}`, // höchstes Level: nur noch die Anzahl
    schliessen: 'Schließen',
  },

  spendenUebersicht: {
    titel: 'Spenden pro Sekunde',
    gesamt: 'Zusammen',
    stufe: (n) => `Stufe ${n}`,
    platzBonus: (x) => `Platz-Bonus ×${x}`, // ab 0.9.0-5
    anteil: (prozent) => `${prozent} %`,
    leer: 'Noch kein Ministry automatisiert',
    schliessen: 'Schließen',
  },

  // Fenster beim Antippen des Prestige-Zählers (Platzhalter-Texte, Lukas kann sie ändern)
  prestige: {
    titel: 'Prestige',
    bisher: (n) => `Bisher ${n}× Prestige`,
    // ab 0.35.0 (Vorschlag Claude): danach wählt man die Ministries selbst
    text: (anzahl) => `Neu anfangen: Danach wählst du deine ${anzahl} Ministries und ihre Plätze selbst.`,
    bekommst: 'Du bekommst',
    karten: (n) => `+${n} Karten`,
    zurueckgesetzt: 'Wird zurückgesetzt',
    zurueckgesetztWas: 'Spenden, Stufen und AUTO',
    bleibt: 'Bleibt',
    bleibtWas: 'Segen, Karten, Karten-Level und Charaktere',
    knopf: 'Prestige!',
    // ab 0.11.0, Wortlaut Lukas (29.11.2026); platz = höchster Platz, stufe = nötige Stufe
    bedingung: (platz, stufe) => `Benötigt das ${platz}. Ministry auf Stufe ${stufe}`,
    schliessen: 'Schließen',
  },

  // Ab 0.35.0 (Wunsch Lukas): Ministries nach dem Prestige selbst wählen, Prüfungen (Mali) und Gaben (Boni).
  // Alle Texte Vorschlag Claude – Lukas kann sie ändern.
  pruefungen: {
    titel: 'Neuer Durchlauf',
    pruefungenTitel: 'Prüfungen dieses Durchlaufs',
    keine: 'Noch keine Prüfungen. Ab dem 3. Prestige wird es spannender.',
    namen: {
      spendenHalb: 'Spenden halbiert',
      langsam: 'Alles dauert länger',
      offlineWenig: 'Offline halbiert',
      eineQuest: 'Nur 1 Quest',
      abklingDoppelt: 'Abklingzeiten verdoppelt',
      teuer: 'Bauen wird teurer',
      autoTeuer: 'AUTO wird teurer',
      karrenSelten: 'Karren kommt seltener',
      wenigerKarten: 'Weniger Bonus-Karten',
      pfarrerWenig: 'Pfarrer gibt weniger',
    },
    // p = Prüfung aus js/inhalte/pruefungen.js
    wirkung: (p) => ({
      spenden: `Spenden aller Ministries ×${komma(p.faktor)}`,
      dauer: `Alle Durchläufe dauern ×${komma(p.faktor)}`,
      offline: `Offline-Ertrag ×${komma(p.faktor)}`,
      quests: `Nur ${p.anzahl} Quest gleichzeitig`,
      abklingen: `Tempo-Knopf und Charaktere nach Zeit: Abklingzeit ×${komma(p.faktor)}`,
      kosten: `Bauen und Stufen kosten ×${komma(p.faktor)}`,
      auto: `AUTO kostet ×${komma(p.faktor)}`,
      karren: `Bibel-Karren kommt nur alle ${dauerText(REGELN.karrenAbstandSek / 60 * p.faktor)}`,
      bonusKarten: `Chance auf eine Karte je Bonus ×${komma(p.faktor)}`,
      pfarrer: `Pfarrer bringt nur ${Math.max(1, Math.round(REGELN.pfarrerSegen * p.faktor))} Segen`,
    })[p.art] || '',
    // Gabe eines Ministrys: g = Eintrag aus GABEN, s = Stärke auf dem aktuellen Karten-Level
    gabeTitel: 'Gabe',
    gabe: (g, s) => ({
      spenden: `Spenden aller Ministries ×${komma(s)}`,
      geschwindigkeit: `Alle Ministries ×${komma(s)} schneller`,
      offline: `Offline-Ertrag ×${komma(s)}`,
      quests: `+1 Quest (höchstens 3), Quest-Truhen +${komma(s)} ${s === 1 ? 'Karte' : 'Karten'}`,
      abklingen: `Abklingzeiten ×${komma(s)} (Tempo-Knopf, Charaktere nach Zeit)`,
      kosten: `Bauen und Stufen kosten ×${komma(s)}`,
      auto: `AUTO kostet ×${komma(s)}`,
      karren: `Bibel-Karren alle ${dauerText(Math.round(REGELN.karrenAbstandSek / 60 * s))}, +${g.karrenSegen || 0} Segen`,
      bonusKarten: `Chance auf eine Karte je Bonus +${komma(s * 100)} %`,
      pfarrer: `Pfarrer bringt ×${komma(s)} Segen`,
      tempo: `Tempo-Knopf hält ×${komma(s)} so lange`,
      prestigeKarten: `Beim Prestige +${komma(s)} Karten`,
      bonusSegen: `Jeder Bonus +${komma(s)} Segen`,
    })[g?.art] || '',
    gabeHinweis: 'Wirkt, solange das Ministry im Durchlauf gebaut ist.',
    gabeKomma: 'Kommazahlen bei Karten und Segen: der Rest ist die Chance auf eins mehr.', // ab 0.35.1
    // ab 0.35.1: kurze Form für die Tabelle der Ministry-Karte und „Nächstes Level bringt“
    gabeKurz: (g, s) => ({
      spenden: `Spenden ×${komma(s)}`,
      geschwindigkeit: `Tempo ×${komma(s)}`,
      offline: `Offline ×${komma(s)}`,
      quests: `Quest-Truhen +${komma(s)}`,
      abklingen: `Abklingzeiten ×${komma(s)}`,
      kosten: `Kosten ×${komma(s)}`,
      auto: `AUTO ×${komma(s)}`,
      karren: `Karren ×${komma(s)}`,
      bonusKarten: `Karten-Chance +${komma(s * 100)} %`,
      pfarrer: `Pfarrer ×${komma(s)}`,
      tempo: `Tempo-Knopf ×${komma(s)}`,
      prestigeKarten: `Prestige +${komma(s)} Karten`,
      bonusSegen: `Bonus +${komma(s)} Segen`,
    })[g?.art] || '',
    gabeNaechstes: (vorher, nachher) => `Gabe: ${vorher} → ${nachher}`,
    gabeAktiv: 'Wirkt gerade',
    gabeWartet: 'Wirkt ab dem Bau',
    gleichtAus: (name) => `Mildert „${name}“`,
    gegen: (name) => `Hilft dagegen: ${name}`,
    plaetzeTitel: 'Deine Ministries',
    erklaerung: 'Tippe zwei Ministries an, um sie zu tauschen. Platz 1 steht unten und wird zuerst gebaut – seine Gabe wirkt also sofort.',
    platz: (nr) => `Platz ${nr}`,
    reserveTitel: 'Nicht dabei',
    empfohlen: 'Empfohlen',
    los: 'Los geht\'s!',
    gewaehlt: (name) => `${name} ausgewählt – jetzt ein zweites antippen`,
    // Josua (ab 0.35.0, Vorschlag Claude)
    wuerfeln: 'Neu würfeln',
    streichen: 'Streichen',
    josuaRest: (name, w, s) => `${name}: noch ${w}× neu würfeln${s ? `, ${s}× streichen` : ''}`,
    // im laufenden Durchlauf (Prestige-Fenster)
    laufTitel: 'Dieser Durchlauf',
    gabenTitel: 'Gaben, die gerade wirken',
    keineGaben: 'Noch keine – baue Ministries, dann wirken ihre Gaben.',
    knopf: 'Prüfungen und Gaben',
  },

  // Rangliste (ab 0.12.0, Wunsch Lukas): nur Name und Prestige. Platzhalter-Texte, Lukas kann sie ändern.
  rangliste: {
    titel: 'Rangliste',
    knopf: 'Rangliste', // kleiner Text unter dem Symbol oben in der Kopfzeile
    laedt: 'Rangliste wird geladen …',
    fehler: 'Die Rangliste ist gerade nicht erreichbar. Versuch es später nochmal.',
    leer: 'Noch niemand in der Rangliste.',
    // ab 0.21.0: Eintrag nur mit Login (Wortlaut Lukas)
    ohneName: 'Logg dich kostenlos ein um dein Spielstand zu sichern und im Highscore aufzutauchen!',
    zuEinstellungen: 'Einloggen',
    platz: (n) => `${n}.`,
    du: (name) => `${name} (du)`,
    name: 'Name',
    prestige: 'Prestige',
    schliessen: 'Schließen',
  },

  // Profil-Karte in der Rangliste (ab 0.34.0, Wunsch Lukas: kompakt, beste Karten, 2–3 Statistiken). Texte: Vorschlag Claude.
  profil: {
    laedt: 'Profil wird geladen …',
    fehler: 'Das Profil ist gerade nicht erreichbar. Versuch es später nochmal.',
    platz: (n) => `Platz ${n} in der Rangliste`,
    platzDu: (n) => `Platz ${n} in der Rangliste – das bist du`,
    prestige: 'Prestige',
    stufen: 'Ministry-Stufen',
    charaktere: 'Charaktere',
    besteKarten: 'Beste Karten',
    keineKarten: 'Noch keine Karten gesammelt.',
  },

  // Einstellungen (ab 0.12.0, Wunsch Lukas): nur hier wird der Spitzname eingestellt
  einstellungen: {
    titel: 'Einstellungen',
    spitzname: 'Spitzname',
    spitznameText: 'So heißt du in der Rangliste.',
    platzhalter: 'Dein Spitzname',
    speichern: 'Speichern',
    gespeichert: 'Gespeichert!',
    offline: 'Gespeichert. Die Rangliste holt es nach, sobald du online bist.',
    kurz: (n) => `Mindestens ${n} Zeichen`,
    lang: (n) => `Höchstens ${n} Zeichen`,
    schliessen: 'Schließen',
    nutzungsdaten: 'Nutzungsdaten teilen', // ab 0.25.0, Formulierung Lukas (Schalter, Standard an)
  },

  // Neuigkeiten in den Einstellungen (ab 0.21.0, Wunsch Lukas: kurz und knapp, nur sehr große Funktionen,
  // aber jeden Charakter, sonst „Performance“ oder „Design“; kein Datum, keine Uhrzeit). Neueste Version zuerst.
  // Bei jedem Update oben eine Version ergänzen (Quelle der Einträge: Vorschlag Claude aus ARCHITEKTUR.md und Git-Verlauf).
  neuigkeiten: {
    titel: 'Neuigkeiten',
    aufklappen: 'Aufklappen',
    zuklappen: 'Zuklappen',
    version: (v) => `Version ${v}`,
    aktuelleVersion: (v) => `Aktuelle Version: ${v}`, // ab 0.22.0 (Wunsch Lukas): oben bei den Neuigkeiten, damit man einen Hotfix sieht
    versionen: [
      { version: '0.35.2', punkte: ['Updates zuverlässiger', 'Adventskalender sicher bei falscher Uhr', 'Event-Belohnung bis 31.12.'] }, // Vorschlag Claude
      { version: '0.35.1', punkte: ['Ministry-Level verbessern nur noch die Gabe'] }, // Vorschlag Claude
      { version: '0.35.0', punkte: ['Ministries selbst wählen', 'Gaben und Prüfungen', 'Josua würfelt Prüfungen', 'Pfarrer gibt 5 statt 10 Segen'] }, // Vorschlag Claude
      { version: '0.34.0', punkte: ['Profil-Karte in der Rangliste', 'Spenden oben größer'] }, // Vorschlag Claude (nachgetragen)
      { version: '0.33.0', punkte: ['Vogel-Update', 'Mehr Erfolge mit Karten-Belohnungen', 'Hinweis-Pfeil'] }, // Vorschlag Claude (nachgetragen)
      { version: '0.32.0', punkte: ['Neue Seltenheit Episch: Mose und Paulus', 'Neue Charaktere: Salomo, Ruth und Josua', 'Trades', 'Truhen zeigen vor dem Kauf, was drin steckt', 'Fähigkeiten haben Titel'] }, // Vorschlag Claude
      { version: '0.31.0', punkte: ['Stau vor dem Bibel-Karren', 'Bessere Darstellung auf Android-Handys', 'Design'] }, // Vorschlag Claude
      { version: '0.30.0', punkte: ['Dorfrand oben mit Teich, Pavillon, Picknickplatz', 'Zäune und Hecken', 'Design'] }, // Vorschlag Claude
      { version: '0.29.0', punkte: ['Passanten laufen die ganze Straße entlang', 'Neue Passanten', 'Pfarrer antippen: 10 Segen'] }, // Vorschlag Claude
      { version: '0.28.0', punkte: ['Mehr Leben zwischen den Ministries', 'Neue Nachbarn mit kleinen Animationen', 'Design'] }, // Vorschlag Claude
      { version: '0.27.0', punkte: ['Mehr Leben auf dem Marktplatz', 'Brot-Szene nach der Rückkehr', 'Passanten auf der Straße', 'Design'] }, // Vorschlag Claude
      { version: '0.24.0', punkte: ['Weihnachts-Event „Stern über Bethlehem“', 'Neue Charaktere: Josef, Hirte und Engel Gabriel', 'Weihnachts-Truhe', 'Offline-Belohnung jetzt 50 %'] }, // Vorschlag Claude, von Lukas freigegeben (01.12.2026)
      { version: '0.23.0', punkte: ['Neu: Die gute Rase mit 25 Stufen', 'Feedback-Button', 'Karten in Belohnungen antippen', 'AUTO kostet je nach Einkommen', 'Design'] }, // Vorschlag Claude
      { version: '0.22.0', punkte: ['Ministries bis Level 30', 'Neuer Look für Ministries ab Level 10', 'Neue Karten groß in der Mitte', 'Karten laden schneller', 'Design'] }, // Vorschlag Claude
      { version: '0.21.0', punkte: ['Login: Spielstand sichern', 'Marktplatz', 'Neue Charaktere: Eva und Stephanus', 'Prestige-Animation', 'Design'] },
      { version: '0.20.0', punkte: ['Neue Charaktere: Adam, Jona, Gideon, Ester und Elia', 'Ultra seltene Karten', 'Bronzetruhe', 'Performance und Design'] },
      { version: '0.19.0', punkte: ['Quests mit Quest-Truhen', 'Schwierigkeit steigt mit jedem Prestige', 'Filter in den Karten'] },
      { version: '0.18.0', punkte: ['Neue Charaktere: Timotheus und Zachäus', 'Erfolg „Gesammelte Karten“', 'Design'] },
      { version: '0.17.0', punkte: ['Tempo-Knopf', 'Design'] },
      { version: '0.16.0', punkte: ['Neue Ministries', 'Neue-Karte-Animation', 'Design'] },
      { version: '0.15.0', punkte: ['Neue Charaktere: Abraham und Lazarus', 'Bibel-Karren', 'Silbertruhe'] },
      { version: '0.14.0', punkte: ['Design'] },
      { version: '0.13.0', punkte: ['Design'] },
      { version: '0.12.0', punkte: ['Rangliste', 'Einstellungen mit Spitzname'] },
      { version: '0.11.0', punkte: ['Neuer Shop', 'Design'] },
      { version: '0.10.0', punkte: ['Neuer Charakter: Daniel', 'Karten sortieren', 'Design'] },
      { version: '0.9.0', punkte: ['Neuer Charakter: König David', 'Seltene Karten'] },
      { version: '0.8.0', punkte: ['Truhen und Kollekten-Korb', 'Karten-Level', 'Neuer Charakter: Maria'] },
    ],
  },

  // Konto in den Einstellungen (ab 0.21.0, Wunsch Lukas). Einladung = Wortlaut Lukas, Rest Platzhalter (Vorschlag Claude).
  konto: {
    titel: 'Konto',
    einladung: 'Logg dich kostenlos ein um dein Spielstand zu sichern und im Highscore aufzutauchen!',
    mitEmail: 'Mit E-Mail',
    mitPasswort: 'Mit Benutzername & Passwort',
    emailText: 'Wir schicken dir einen Code per E-Mail. Kein Passwort nötig.',
    email: 'E-Mail',
    emailPlatzhalter: 'name@beispiel.de',
    codeSenden: 'Code senden',
    code: 'Code aus der E-Mail',
    codePlatzhalter: '123456',
    codeText: (email) => `Code an ${email} geschickt. Schau auch im Spam-Ordner nach.`,
    einloggen: 'Einloggen',
    registrieren: 'Neues Konto',
    benutzername: 'Benutzername',
    benutzernameText: 'So heißt du in der Rangliste.',
    benutzernamePlatzhalter: 'Dein Benutzername',
    passwort: 'Passwort',
    passwortPlatzhalter: 'Mindestens 8 Zeichen',
    kontoErstellen: 'Konto erstellen',
    zurueck: 'Zurück',
    laedt: 'Einen Moment …',
    angemeldetAls: (name) => `Eingeloggt als ${name}`,
    gespeichertJetzt: 'Spielstand gerade gesichert',
    gespeichertVor: (min) => `Spielstand gesichert vor ${min} min`,
    nochNicht: 'Spielstand wird gleich gesichert',
    speichert: 'Spielstand wird gesichert …',
    offline: 'Offline – wird gesichert, sobald du wieder online bist',
    fehlerStatus: 'Sichern hat nicht geklappt. Versuch es später nochmal.',
    abmelden: 'Abmelden',
    frageTitel: 'Welchen Spielstand möchtest du behalten?',
    frageText: 'In deinem Konto ist schon ein Spielstand gespeichert. Der andere wird ersetzt.',
    dieses: 'Dieses Gerät',
    imKonto: 'Im Konto gespeichert',
    uebersicht: (prestige, karten, segen) => `Prestige ${prestige} · ${karten} Karten · ${segen} Segen`,
    behalten: 'Diesen behalten',
    geladenTitel: 'Spielstand geladen',
    geladenText: 'Dein neuerer Spielstand aus dem Konto ist jetzt auf diesem Gerät.',
    // Meldungen (Codes aus js/system/wolke.js bzw. der Datenbank)
    meldungen: {
      name_kurz: 'Benutzername: mindestens 3 Zeichen',
      name_lang: 'Benutzername: höchstens 16 Zeichen',
      name_zeichen: 'Benutzername: nur Buchstaben, Ziffern, _ . -',
      name_ungueltig: 'Benutzername: 3–16 Zeichen, nur Buchstaben, Ziffern, _ . -',
      name_vergeben: 'Dieser Benutzername ist schon vergeben.',
      passwort_kurz: 'Passwort: mindestens 8 Zeichen',
      falsch: 'Benutzername oder Passwort stimmt nicht.',
      gesperrt: 'Zu viele Versuche. Versuch es später nochmal.',
      email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
      zu_oft: 'Zu viele Versuche. Versuch es später nochmal.',
      code: 'Der Code stimmt nicht oder ist abgelaufen.',
      code_gesendet: '',
      offline: 'Keine Verbindung. Versuch es später nochmal.',
      sitzung: 'Du wurdest abgemeldet. Bitte logg dich neu ein.',
      fehler: 'Das hat nicht geklappt. Versuch es später nochmal.',
    },
  },

  // Erfolge (Namen von Lukas, 28.11.2026; ohne Untertitel)
  erfolge: {
    titel: 'Erfolge',
    rang: 'Sammler-Rang',
    boni: { name: 'Gesammelte Boni', zaehlt: 'Jeder erreichte Bonus zählt 1.' },
    charakter: { name: 'Verbesserte Charakter-Karten', zaehlt: 'Jedes Level-up einer Charakter-Karte zählt 1.' },
    ministry: { name: 'Verbesserte Ministry-Karten', zaehlt: 'Jedes Level-up einer Ministry-Karte zählt 1.' },
    karten: { name: 'Gesammelte Karten', zaehlt: 'Jede verschiedene Karte, die du hast, zählt 1.' }, // ab 0.18.0
    // ab 0.33.0 (Wunsch Lukas; Namen der Erfolge wörtlich, Erklärungen Vorschlag Claude)
    prestige: { name: 'Durchgeführte Prestige', zaehlt: 'Jedes Prestige zählt 1.' },
    quests: { name: 'Abgeschlossene Quests', zaehlt: 'Jede geöffnete Quest-Truhe zählt 1.' },
    eventTop10: { name: 'Events in den Top 10 abgeschlossen', zaehlt: 'Jedes Event, das du auf Platz 1–10 der Rangliste abschließt, zählt 1.' },
    voegel: { name: 'Entdeckte Vogelarten', zaehlt: 'Jede Vogelart, die du entdeckst, zählt 1.' },
    rangZaehlt: 'Jede erreichte Stufe der anderen Erfolge zählt 1.',
    stufe: (n, gesamt) => `Stufe ${n}/${gesamt}`,
    stufeBand: (n, gesamt) => `${n}/${gesamt}`, // Band unter der Medaille
    fortschritt: (wert, ziel) => `${wert} / ${ziel}`,
    einsammeln: 'Einsammeln',
    belohnung: 'Belohnung',
    fertig: 'Alle Stufen geschafft!',
    erreicht: 'Erfolg erreicht!',
    schliessen: 'Schließen',
    // Detail-Fenster mit allen Stufen (ab 0.9.0-4)
    stufenKopf: (n, gesamt) => `Stufen · ${n} von ${gesamt} geschafft`,
    stufeNr: (n) => `Stufe ${n}`,
    eingesammelt: 'Eingesammelt',
    geschafft: 'Geschafft! Jetzt einsammeln',
    gesperrt: 'Noch gesperrt',
    details: (name) => `${name}: Stufen ansehen`,
    // ab 0.33.0: Stufen mit Karte (Seltenheit aus seltenheit, z. B. „Ultra Selten“)
    karte: 'Karte', // kleines Schild am Belohnungs-Knopf
    karteBelohnung: (seltenheit) => `+ 1 Karte · ${seltenheit}`,
    karteBelohnungTitel: (nr) => `Erfolg · Stufe ${nr}`, // Titel des Belohnungs-Fensters (kurz, passt in die Kopfleiste)
  },

  // Shop (ab 0.8.0). Weitere Truhen: Namen hier unter truhen eintragen (id wie in js/inhalte/truhen.js).
  shop: {
    titel: 'Shop',
    truhenTitel: 'Truhen',
    truhen: {
      holz: { name: 'Holztruhe' },
      // Eisentruhe (ab 0.8.0-3); inhalt ersetzt hier den allgemeinen Text darunter
      eisen: { name: 'Eisentruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden und mit Glück eine seltene Karte` },
      // Bronzetruhe (ab 0.20.0, Name Lukas): Inhalt der bisherigen Silbertruhe
      bronze: { name: 'Bronzetruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden, öfter seltene und mit Glück eine sehr seltene Karte` },
      // Silbertruhe (ab 0.15.0, ab 0.20.0 neu mit Ultra Selten)
      silber: { name: 'Silbertruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden, viele seltene, öfter sehr seltene und mit viel Glück eine ultra seltene Karte` },
      // ab 0.24.0 (Weihnachts-Event, nur während des Events) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
      weihnachten: { name: 'Weihnachts-Truhe', inhalt: (karten) => `${karten} Karten wie in der Silbertruhe, dazu viele Karten von Josef, Hirte und Engel Gabriel` },
    },
    inhalt: (karten) => `${karten} zufällige Karten, manchmal auch Spenden`,
    // Kollekten-Korb (ab 0.8.0-2)
    korbTitel: 'Jede Stunde gratis',
    korb: {
      name: 'Kollekten-Korb',
      inhalt: (karten, min, max) => `${karten} zufällige Karten, ${min}\u2060–\u2060${max}\u00a0Segen und mit viel Glück eine seltene Karte`,
      abholen: 'Abholen',
      gratis: 'Gratis',
      wartet: 'Nächster in',
    },
    kaufen: 'Öffnen',
    schliessen: 'Schließen',
    // Neues Shop-Design (ab 0.11.0-5, Skizze von Lukas abgenommen 29.11.2026)
    karten: (n) => (n === 1 ? '1 Karte' : `${n} Karten`),
    spendenChance: (prozent) => `${prozent}\u00a0% Chance auf Spenden`, // Formulierung bei allen Truhen gleich (Lukas)
    segenSpanne: (min, max) => `${min}\u2060–\u2060${max}`,
    chanceAuf: 'Chance auf:',
    chanceMehr: '…', // ab 0.15.1: steht hinter den Mini-Porträts, wenn nicht alle in eine Reihe passen
    neu: 'NEU!',
    abholen: 'Abholen!',
    kontoSegen: 'Dein Segen',
    // ab 0.32.0 (Wunsch Lukas „ganz minimal ein Counter“): kleiner Zähler an der Silbertruhe bis zur garantierten epischen Karte (Text Vorschlag Claude)
    epischIn: (n) => (n === 1 ? 'Episch: nächste Truhe' : `Episch in ${n}`),
    epischHilfe: (n) => (n === 1 ? 'Die nächste Silbertruhe enthält sicher eine epische Karte' : `In ${n} Silbertruhen ist sicher eine epische Karte`),
    // Bestätigungsfenster vor dem Kauf einer Truhe (ab 0.32.0, Wunsch Lukas) – Texte Vorschlag Claude
    bestaetigung: {
      titel: 'Truhe kaufen?',
      drin: 'Das steckt drin',
      hinweis: 'Erwarteter Anteil der Karten in dieser Truhe',
      kaufen: 'Kaufen',
      abbrechen: 'Abbrechen',
      zuWenig: 'Zu wenig Segen',
      anteil: (zahl) => `${zahl} %`, // zahl ist schon formatiert, z. B. „80“, „12,3“ oder „0,05“
    },
    // Karten-Shop (ab 0.25.0, Wunsch Lukas) – Texte Vorschlag Claude
    kartenshop: {
      titel: 'Karten',
      stueck: (n) => `×${n}`,
      neuIn: (zeit) => `Neu in ${zeit}`,
      ausverkauft: 'Ausverkauft',
      kaufen: (name) => `Kaufen: ${name}`,
      // Reroll (ab 0.33.0, Wunsch Lukas) – Texte Vorschlag Claude
      reroll: 'Neu würfeln',
      rerollKnopf: (preis) => `Karten neu würfeln für ${preis} Segen`,
      rerollHinweis: (start) => `Preis steigt je Reroll, um Mitternacht wieder ${start}`,
    },
  },

  // Fenster mit den neuen Karten (nach einer Truhe oder einem Prestige)
  belohnung: {
    truhe: (name) => `${name} geöffnet!`,
    prestige: 'Prestige-Belohnung',
    manna: 'Manna eingesammelt!', // ab 0.32.0, Mose (Vorschlag Claude)
    karten: (n) => (n === 1 ? '1 neue Karte' : `${n} neue Karten`),
    plus: (n) => `+${n}`,
    spenden: 'Spenden',
    segen: 'Segen',
    neu: 'Neu!', // Abzeichen an einer seltenen Karte, die man zum ersten Mal bekommt (ab 0.8.0-3)
    neueKarte: 'Neue Karte!', // Banner über einer neu freigeschalteten Karte beim Aufdecken (ab 0.16.0)
    neueKarteWeiter: 'Tippen zum Weiter', // Hinweis unter der großen neuen Karte in der Mitte (ab 0.22.0)
    knopf: 'Super!',
    schliessen: 'Schließen',
  },

  offline: {
    titel: 'Willkommen zurück!',
    text: (dauer) => `Während du weg warst (${dauer}):`,
    knopf: 'Super!',
  },
  // Trades (ab 0.32.0): Sprechblase wörtlich Lukas, Rest Vorschlag Claude (lockerer Ton der Figuren)
  trades: {
    blase: 'joo sollen wir traden, bro?', // Wunsch Lukas (wörtlich)
    wer: { opa: 'Opa auf der Bank', kind: 'Kind mit Drachen' }, // nur für Vorlese-Hilfen
    blaseLabel: (wer) => `${wer} will tauschen`,
    titel: { opa: 'Kleiner Tausch, bro?', kind: 'Deal, bro?' },
    duGibst: 'Du gibst',
    duBekommst: 'Du bekommst',
    duHast: (n) => `du hast: ${n}`,
    mal: (n) => `×${n}`,
    rest: (sek) => `noch ${uhrText(sek)}`,
    annehmen: 'Annehmen',
    ablehnen: 'Ablehnen',
    zuWenig: 'Reicht noch nicht',
    schliessen: 'Schließen',
    danke: 'Deal! 🤝',
    schade: 'Okay, bro.',
  },
  // Vogel-Update (ab 0.33.0, Wunsch Lukas): Sprechblase beim Antippen eines Vogels in der Spielwelt.
  // Arten fest (Lukas), Funfacts Vorschlag Claude (Lukas passt an), je höchstens ca. 90 Zeichen.
  voegel: {
    label: 'Vogel antippen', // nur für Vorlese-Hilfen (verrät die Art nicht)
    neu: 'NEU!',
    entdeckt: (n, gesamt) => `${n} von ${gesamt} Vogelarten entdeckt`, // steht nur beim ersten Antippen einer Art
    arten: {
      amsel: { name: 'Amsel', fakt: 'Singt oft schon vor Sonnenaufgang – in der Stadt manchmal sogar nachts unter Laternen.' },
      rotkehlchen: { name: 'Rotkehlchen', fakt: 'Sieht niedlich aus, verteidigt sein Revier aber sogar gegen das eigene Spiegelbild.' },
      kohlmeise: { name: 'Kohlmeise', fakt: 'Ihr „Zi-zi-bäh“ ist schon im Januar zu hören – für viele der erste Frühlingsbote.' },
      blaumeise: { name: 'Blaumeise', fakt: 'Sieht UV-Licht: Für andere Blaumeisen leuchtet ihr blauer Scheitel noch viel stärker.' },
      spatz: { name: 'Spatz', fakt: 'Nimmt gern ein Staubbad – Wellness gegen lästige Federmilben.' },
      buchfink: { name: 'Buchfink', fakt: 'Hat Dialekte: Ein Buchfink aus Bayern singt anders als einer von der Küste.' },
      star: { name: 'Star', fakt: 'Ein Stimmenimitator: Er ahmt andere Vögel, Handyklingeln und sogar Alarmanlagen nach.' },
      elster: { name: 'Elster', fakt: 'Erkennt sich im Spiegel – das schaffen sonst fast nur Menschenaffen, Delfine und Elefanten.' },
      eichelhaeher: { name: 'Eichelhäher', fakt: 'Versteckt im Herbst Tausende Eicheln. Die vergessenen? Werden zu neuen Eichen.' },
      buntspecht: { name: 'Buntspecht', fakt: 'Trommelt über zehnmal pro Sekunde – und bekommt davon trotzdem kein Kopfweh.' },
      rauchschwalbe: { name: 'Rauchschwalbe', fakt: 'Fängt Insekten im Flug und trinkt im Tiefflug übers Wasser. Landen? Überbewertet.' },
      weissstorch: { name: 'Weißstorch', fakt: 'Bringt keine Babys – fliegt aber jeden Herbst bis zu 10.000 km nach Afrika.' },
    },
  },

  // ── EVENTS (ab 0.24.0) ── Vorschlag Claude, von Lukas freigegeben (01.12.2026); Eventseite Absatz 1–2 Formulierung Lukas.
  // Neues Event: Block kopieren, Schlüssel = id aus js/inhalte/events/*.js.
  events: {
    'weihnachten-2026': {
      titel: 'Stern über Bethlehem',
      abzeichen: 'Weihnachten 2026', // kleines Abzeichen auf den Karten von Josef, Hirte, Gabriel (dauerhaft)
      knopf: 'Weihnachts-Event', // Event-Knopf im normalen Spiel (Vorlese-Hilfe/Sprechblase)
      sterne: 'Sterne', // Name der Event-Währung
      ministries: {
        krippenspiel: 'Krippenspiel', christvesper: 'Christvesper', adventsbasar: 'Adventsbasar', sternsinger: 'Sternsinger',
        plaetzchenbacken: 'Plätzchenbacken', adventsfenster: 'Lebendiger Adventskalender', krippenausstellung: 'Krippenausstellung',
      },
      leiste: { kalender: 'Kalender', info: 'Event', rangliste: 'Rangliste' },
      zurueckSpiel: 'Zurück zum Spiel', // ab 0.24.1, Knopf oben links (Wahl Lukas)
      quests: {
        titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Sterne', schlitten: 'Leere den Schlitten', geschenke: 'Öffne Geschenke' },
        belohnung: 'Geschenk geöffnet!',
      },
      schlitten: 'Geschenke-Schlitten einsammeln',
      geschenk: { titel: 'Geschenk!', text: (sterne) => `+${sterne} Sterne`, ok: 'Danke!' },
      kalender: {
        titel: 'Adventskalender',
        nachholen: (preis) => `${preis}`,
        zuWenig: 'Nicht genug Sterne',
        sterne: (n) => `+${n} Sterne`,
        segen: (n) => `+${n} Segen`,
        karte: (name) => `Karte: ${name}`,
        fuersSpiel: 'Segen und Karten bekommst du im normalen Spiel.', // nur noch im Geschenk-Fenster eines Türchens
        geoeffnet: (n) => `Türchen ${n}`,
      },
      info: { // Eventseite: von Lukas freigegeben (01.12.2026)
        titel: 'Stern über Bethlehem',
        // Absatz 1 und 2 Formulierung Lukas (01.12.2026), Absatz 3 Vorschlag Claude, von Lukas bestätigt
        absaetze: [
          'EVENT! Unser Adventskalender wird ein eigenes Event! Sicher dir großartige Belohnungen!',
          'Ende: 24.12. 18:00 | Belohnung nach Platzierung',
          'Während des Events stecken Josef, der Hirte und Engel Gabriel in allen Truhen – und im Shop gibt es die Weihnachts-Truhe.',
        ],
        belohnungenTitel: 'Belohnungen der Rangliste',
        platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
        segen: (n) => `${n} Segen`,
        ultra: (n) => (n === 1 ? '1 ultra seltene Karte' : `${n} ultra seltene Karten`),
        je: (n) => `je ${n} Karten Josef, Hirte, Gabriel`,
        nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
        // ab 0.24.1 (neue Eventseite) – Vorschlag Claude
        endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
        mal: (n) => `×${n}`,
        oder: (n) => `${n}×`, // Zahl über der Gruppe der möglichen ultra seltenen Karten
        ende: 'Das Event endet am 25.12. um 18:00 Uhr. Übrige Sterne verfallen. Die Belohnung kannst du bis 31.12. abholen.', // Zusatz ab 0.35.2: Vorschlag Claude
      },
      rangliste: {
        titel: 'Event-Rangliste',
        sterne: 'Sterne',
        vorbei: 'Die Rangliste ist ausgewertet.',
      },
      belohnung: {
        titel: 'Deine Event-Belohnung',
        text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
        abholen: 'Abholen',
        abgeholt: 'Event-Belohnung abgeholt!',
        fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
      },
      geschenkeAusEvent: 'Geschenke aus dem Adventskalender',
    },
  },
};
