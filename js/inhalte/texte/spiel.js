// INHALT: Texte – Spielwelt, Quests, Tempo, Feedback, Pass, Leiste, Welt, Flug, Level, Fähigkeiten.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.
import { TEMPO_X, dauerText, uhrText } from './hilfen.js';
import { REGELN } from '../regeln.js';


export const TEXTE_SPIEL = {
  // ab 0.36.0 (Aufräum-Analyse B12): das Spiel wurde in einem anderen Tab/Fenster geöffnet. Vorschlag Claude.
  tab: {
    titel: 'Spiel ist woanders offen',
    text: 'Du spielst gerade in einem anderen Fenster. Hier ist das Spiel pausiert, damit nichts verloren geht.',
    knopf: 'Hier weiterspielen',
  },

  // ab 0.40.3 (Stabilitäts-Check): Speichern scheitert mehrmals hintereinander (Speicher voll/gesperrt). Vorschlag Claude.
  // ab 0.40.4: Knopf für Meldungen vom Server, wenn Lukas keinen eigenen Knopftext einträgt. Vorschlag Claude.
  persoenlicheMeldung: { knopf: 'OK', geschenkTitel: 'Dein Geschenk', ja: 'Ja', nein: 'Nein',
    // ab 0.92.0 (Wunsch Lukas): großes Update-Fenster für Release-Meldungen aus dem Admin-Panel – Texte Vorschlag Claude
    update: { band: 'Update!', version: (v) => `Version ${v}`, knopf: 'Los geht\'s!' } }, // ja/nein ab 0.76.0: Frage-Meldung // geschenkTitel ab 0.62.1: Fenster mit Segen/Karten aus einer Meldung

  speicherVoll: {
    titel: 'Speichern klappt nicht',
    text: 'Dein Handy lässt das Spiel gerade nicht speichern (Speicher voll oder privater Modus). Gib etwas Speicher frei, sonst geht dein Fortschritt beim Schließen verloren.',
    knopf: 'Verstanden',
  },

  // ab 0.36.0 (Aufräum-Analyse B11): Hinweis, wenn das Spiel wegen eines Fehlers hängt. Vorschlag Claude.
  fehler: {
    titel: 'Hoppla!',
    text: 'Da ist etwas schiefgelaufen. Lade das Spiel neu – dein Spielstand ist gespeichert.',
    knopf: 'Neu laden',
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
      pfarrer: 'Sammel Segen vom Pfarrer', // ab 0.68.0, Titel ab 0.71.0 von Lukas
      voegel: 'Tippe Vögel an',
      tempo: 'Aktiviere den Tempoboost',
      kollekte: 'Sammel den Kollektenkorb ein',
    },
    stand: (stand, ziel) => `${stand}/${ziel}`,
    fertig: 'Öffnen!', // steht im Balken, sobald die Quest geschafft ist
    oeffnen: 'Quest geschafft: Truhe öffnen', // für Vorlese-Hilfen
    belohnung: 'Quest-Truhe geöffnet!',
    // ab 0.56.0 (Feedback #12, Vorschlag Claude): Karren-Quest angetippt, der Karren ist gerade nicht da
    karrenUnterwegs: 'Der Bibel-Karren ist unterwegs',
    karrenUnterwegsText: 'Bald steht er wieder am Weg.',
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
    geraetHinweis: 'Bei Bugs schicken wir Infos zu deinem Gerät mit (Modell, Browser, Bildschirm), damit wir den Fehler finden.', // ab 0.38.0, Vorschlag Claude
    senden: 'Senden',
    sendet: 'Sendet …',
    danke: 'Danke!',
    fehler: 'Hat nicht geklappt. Nochmal?',
    zuOft: 'Zu viel auf einmal. Später nochmal.',
    schliessen: 'Schließen',
  },

  // Ideen für Minispiele (ab 1.43.0). titel und text von Lukas (02.01.2027), übrige Texte Vorschlag Claude.
  spielidee: {
    knopf: 'Minispiel-Idee', // für Vorlese-Hilfen am Symbol
    titel: 'Dein eigenes Mini-Spiel in IdleChurch!',
    text: `Schreibe uns deine Idee für ein Minispiel - wenn wir es übernehmen und es live geht bekommst du ${REGELN.spielidee.segen} (!) Segen!`,
    platzhalter: 'Was ist deine Idee?',
    nameOk: 'Mein Benutzername darf im Minispiel stehen („Idee von …“)',
    klein: 'Mit dem Absenden dürfen wir deine Idee im Spiel umsetzen. Kommt dieselbe Idee mehrmals, zählt die erste.',
    senden: 'Idee abschicken',
    sendet: 'Sendet …',
    danke: 'Danke für deine Idee!',
    dankeText: 'Wir melden uns, wenn sie ins Spiel kommt.',
    fehler: 'Hat nicht geklappt. Nochmal?',
    zuOft: `Höchstens ${REGELN.spielidee.proTag} Ideen am Tag. Morgen geht es weiter!`,
    konto: 'Dafür brauchst du kurz ein Konto, sonst wissen wir nicht, wer die Segen bekommt.',
    zumKonto: 'Zum Konto',
    hinweis: `Neu: Hast du eine Idee für ein Minispiel? Kommt sie ins Spiel, bekommst du ${REGELN.spielidee.segen} Segen!`,
    hinweisOk: 'OK',
    schliessen: 'Schließen',
  },

  // Pass „Die gute Rase“ (ab 0.23.0). Titel von Lukas (mit a, gewollt!); übrige Texte Vorschlag Claude (Lukas: „mach“).
  pass: {
    titel: 'Die gute Rase',
    titelPass: { rase2: 'Die Jagd nach der Dreieinigkeit' }, // ab 1.2.0: Titel je Pass (fehlt einer, gilt titel); Name Lukas
    knopf: 'Die gute Rase öffnen', // für Vorlese-Hilfen am Symbol
    abholbar: (n) => `${n} Belohnung${n === 1 ? '' : 'en'} abholen`, // für Vorlese-Hilfen an der roten Zahl
    endetIn: (tage, std) => (tage > 0 ? `Endet in ${tage} T ${std} Std` : `Endet in ${std} Std`),
    // ab 0.56.0 (Vorschlag Claude): Pass vorbei, Erreichtes kann noch abgeholt werden (Abholfrist, keine neuen XP)
    abholenNoch: (tage, std) => `Pass vorbei – abholen noch ${tage > 0 ? `${tage} T ${std} Std` : `${std} Std`}`,
    stufe: (n) => `Stufe ${n}`,
    stand: (xp, noetig) => `${xp}/${noetig} Pass-XP`,
    alles: 'Alle Stufen geschafft!',
    // ab 0.80.0 (Wunsch Lukas): Bonusstufen nach der letzten Stufe; Texte Vorschlag Claude
    bonusTitel: 'Bonusstufen',
    bonusInfo: (werte) => `Jede Bonusstufe: ${werte.join(' oder ')} Segen – ohne Ende!`,
    bonusAbholen: (n, segen) => `${n}× Bonus abholen · ${segen} Segen`,
    bonusNaechste: (segen) => `Nächste Bonusstufe: ${segen} Segen`,
    bonusAbgeholt: (n) => `Bonus ×${n} abgeholt!`, // für Vorlese-Hilfen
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
    tempoLaeuft: (faktor, sek) => `Pass-Tempo ×${faktor} läuft noch ${uhrText(sek)}`,
    tempoKurz: (faktor, sek) => `×${faktor} ${uhrText(sek)}`, // unter dem Pass-Symbol
    flug: (faktor) => `Tempo ×${faktor}!`,
    schliessen: 'Schließen',
  },

  // Login-Serie (ab 0.58.0, Wunsch Lukas „7 Tage in Folge gibts Bonus“) – Texte Vorschlag Claude
  loginSerie: {
    titel: 'Ein echter Churchie',
    knopf: 'Ein echter Churchie öffnen', // für Vorlese-Hilfen am Symbol
    bereit: 'Tagesbelohnung abholen', // für Vorlese-Hilfen, wenn die rote Markierung leuchtet
    untertitel: 'Komm 7 Tage in Folge vorbei – am 7. Tag wartet der große Bonus!',
    tag: (n) => `Tag ${n}`,
    abholen: 'Abholen!',
    morgen: 'Komm morgen wieder!',
    serie: (n) => `Serie: ${n} von 7 Tagen`,
    hinweis: 'Verpasst du einen Tag, beginnt die Serie wieder bei Tag 1.',
    // Belohnungen auf den Feldern
    segen: (n) => `${n} Segen`,
    spenden: (min) => `${min} Min. Spenden`,
    tempo: (faktor, min) => `Tempo ×${faktor} · ${min} Min.`,
    karte: (name, n) => (n === 1 ? name : `${n}× ${name}`),
    belohnung: (n) => `Tag ${n} abgeholt!`, // Fenster nach dem Abholen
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
    maxMitAnzahl: (n) => `MAX +${n}`, // ab 0.38.0: oben auf dem MAX-Knopf, unten steht der Preis (Vorschlag Claude)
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
    // ab 0.57.0 (Vorschlag Claude): Isaak (Brunnen) und Jakob (Lea/Rahel)
    brunnenBereit: (prozent) => `+${prozent}\u00a0%`, // geschütztes Leerzeichen: kein Umbruch in der Blase // Zahl in der Blase über Isaak
    brunnenEinsammeln: (name) => `Brunnen von ${name} fertigstellen`, // für Vorlese-Hilfen
    brunnenFertig: (nr, prozent) => `Brunnen ${nr}: +${prozent} % Spenden`, // fliegt über dem ersten Ministry hoch
    brunnenRehobot: (prozent) => `Rehobot! +${prozent} % Spenden`, // der Brunnen, der doppelt zählt
    dienstEinsammeln: (name, wer) => `${name} bekommt ${wer}: Belohnung einsammeln`, // für Vorlese-Hilfen
    dienstLeaTitel: 'Moment … das ist ja Lea!',
    dienstRahelTitel: 'Endlich: Rahel!',
    karrenEinsammeln: 'Bibel-Karren einsammeln', // ab 0.15.0, für Vorlese-Hilfen
    karrenStau: 'Ey was macht denn dieser Karren hier!', // ab 0.31.0 (Lukas, wörtlich): Sprechblase des ersten Passanten im Stau vor dem Karren
    // ab 0.33.0: Hinweis-Pfeil zu Abholbarem (nur für Vorlese-Hilfen, Vorschlag Claude)
    hinweisPfeilOben: 'Nach oben: dort gibt es etwas abzuholen',
    hinweisPfeilUnten: 'Nach unten: dort gibt es etwas abzuholen',
    // Eva auf dem Marktplatz (ab 0.21.0): Restzeit über ihr, Texte für Vorlese-Hilfen
    evaUhr: uhrText,
    windUhr: (x, sek) => `×${x} · ${uhrText(sek)}`, // ab 1.32.1: Rückenwind, Schild am Flugplatz
    evaBereit: (name, x) => `${name} antippen: alle Ministries ×${x} schneller`,
    evaAktiv: (name, sek) => `${name}: Tempo läuft noch ${uhrText(sek)}`,
    evaAbklingen: (name, sek) => `${name} wieder bereit in ${uhrText(sek)}`,
    // Jesus auf dem Marktplatz (ab 0.53.0): Vorlese-Hilfen (Vorschlag Claude, sachlich ohne Witz – Design-Leitlinien)
    jesusBereit: (name, minuten) => `${name} antippen: Wunder – ${dauerText(minuten)} vorspulen`,
    jesusAbklingen: (name, sek) => `${name}: nächstes Wunder in ${uhrText(sek)}`,
    // Heiliger Geist (ab 1.0.0): Vorlese-Hilfen (Vorschlag Claude, sachlich – Design-Leitlinien)
    geistBereit: (name) => `${name} antippen: Pfingstfeuer entzünden`,
    geistAbklingen: (name, sek) => `${name}: nächstes Pfingstfeuer in ${uhrText(sek)}`,
    flamme: (nr, max) => `Flamme antippen, bevor sie erlischt (${nr} von ${max})`,
    schoepfungSchild: 'Von Jahwe erschaffen', // ab 1.0.0: Vorlese-Hilfe am leuchtenden Platz (Vorschlag Claude)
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
    wunder: (minuten) => `+${dauerText(minuten)}`, // ab 0.53.0 (Vorschlag Claude), über jedem gebauten Ministry beim Wunder von Jesus
    pfingstfeuer: 'Pfingstfeuer!', // ab 1.0.0 (Vorschlag Claude), über dem Ministry, auf dem die erste Flamme brennt
    flammeTreffer: (betrag) => `+${betrag}`, // ab 1.23.0 (Vorschlag Claude): Flamme getroffen
    eva: (x) => `EVA ×${x}!`, // ab 0.21.0 (Vorschlag Claude), über jedem gebauten Ministry beim Antippen von Eva
    rueckenwind: (x) => `RÜCKENWIND ×${x}!`, // ab 1.32.1 (Vorschlag Claude), über jedem gebauten Ministry, wenn der Missionsflieger drüberfliegt
    segen: (n) => `+${n} Segen`,
    karte: (n) => (n === 1 ? '+1 Karte' : `+${n} Karten`), // Karte beim Bonus (ab 0.8.0)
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
    kartenGesammelt: (n) => `${n} ${n === 1 ? 'Karte' : 'Karten'} gesammelt`,
    aufsteigen: 'Level up!',
    kartenWoher: 'Karten gibt es durch Prestige, aus Truhen im Shop und manchmal bei einem Bonus',
    segenFehlt: (n) => `Genug Karten – für das nächste Level fehlt noch Segen (${n} nötig)`, // ab 0.57.0
    // Seltene Karten (ab 0.8.0-3, z. B. Maria)
    alle: (x) => `Spenden aller Ministries ×${x}`,
    kartenWoherSelten: (name) => `Karten von ${name} gibt es nur mit Glück aus Eisen-, Bronze- und Silbertruhe, dem Kollekten-Korb oder von Abraham`, // ab 0.20.0 mit Bronzetruhe
    // ab 0.24.0 (Event-Charaktere) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    kartenWoherEvent: (name, laeuft) => (laeuft ? `Karten von ${name} gibt es nur während des Weihnachts-Events: aus allen Truhen, der Weihnachts-Truhe und dem Adventskalender` : `Karten von ${name} gab es nur während des Weihnachts-Events`),
    kartenWoherSehrSelten: (name) => `Karten von ${name} gibt es nur mit Glück aus Bronze- und Silbertruhe`, // ab 0.15.0, ab 0.20.0 mit Bronzetruhe
    kartenWoherUltraSelten: (name) => `Karten von ${name} gibt es nur mit viel Glück aus der Silbertruhe oder beim Prestige`, // ab 0.20.0 (Vorschlag Claude)
    kartenWoherLegendaer: (name) => `Karten von ${name} gibt es nur aus der Goldtruhe (sicher in jeder 10.)`, // ab 0.53.0 (Vorschlag Claude)
    kartenWoherEpisch: (name) => `Karten von ${name} gibt es nur mit sehr viel Glück aus der Silbertruhe (sicher in jeder 10.) und manchmal im Karten-Shop`, // ab 0.32.0 (Vorschlag Claude)
    manna: (segen, minuten, karten) => `Manna: ${segen[0]}–${segen[1]} Segen, Spenden für ${dauerText(minuten[0])}–${dauerText(minuten[1])} oder ${karten[0]}–${karten[1]} Karten`, // ab 0.32.0, Mose
    einTempo: (name, x) => `Geschwindigkeit ${name} ×${x}`, // ab 0.20.0, Adam/Jona/Gideon/Elia
    alleTempo: (x) => `Geschwindigkeit aller Ministries ×${x}`, // ab 0.20.0, Ester
    // ab 0.24.0 (Weihnachts-Event) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    verstaerkt: (name, x) => `${name} +${x}`,
    offline: (x, minuten) => `Offline-Belohnung ×${x}${minuten ? ` · offline höchstens ${dauerText(minuten)}` : ''}`, // Zeit ab 0.88.1 (Vorschlag Claude)
    eva: (minuten, x) => `Tempo ×${x} für ${dauerText(minuten)}`, // ab 0.21.0, Eva
    jesus: (minuten, abklingMinuten) => `Wunder ${dauerText(minuten)} · alle ${dauerText(abklingMinuten)}`, // ab 0.53.0, Jesus
    jahwe: (x) => `Erschaffenes Ministry ×${x}`, // ab 1.0.0, Jahwe (Vorschlag Claude)
    geist: (ertragSek, treffer, abklingMinuten) => `${ertragSek} s Ertrag je Treffer · bis zu ${treffer} Treffer · alle ${dauerText(abklingMinuten)}`, // ab 1.23.0, Heiliger Geist (Vorschlag Claude)
    paulus: (prozent, minuten, segen) => `Baukosten −${prozent} % · Missionsreise ${dauerText(minuten)}${segen ? ` · ${segen[0]}–${segen[1]} Segen` : ''}`, // ab 0.32.0, Paulus; Segen ab 0.86.0 (Vorschlag Claude)
    ohne: (name, x) => `Spenden aller Ministries ×${x} ohne ${name}`, // ab 0.21.0, Stephanus
    salomo: (prozent) => `Spenden aller Ministries +${prozent} % je verschiedener Karte`, // ab 0.32.0, Salomo
    ruth: (x, minuten) => `Ähren sammeln ×${x}, Abklingzeit ${dauerText(minuten)}`, // ab 0.32.0, Ruth
    einMinistry: (name, x) => `Spenden ${name} ×${x}`, // ab 0.15.0, Lazarus
    zeitSegen: (segen, minuten) => `${segen} Segen alle ${dauerText(minuten)}`, // ab 0.9.0-6
    zeitKarten: (karten, minuten) => `${karten} ${karten === 1 ? 'Karte' : 'Karten'} alle ${dauerText(minuten)}`, // ab 0.10.0-4, Daniel
    zeitSpenden: (hochrechnung, minuten) => `Spenden für ${dauerText(hochrechnung)} alle ${dauerText(minuten)}`, // ab 0.18.0, Timotheus
    brunnen: (prozent, max, minuten) => `+${prozent} % je Brunnen, höchstens ${max}, alle ${dauerText(minuten)}`, // ab 0.57.0, Isaak
    dienst: (minuten, lea, rahel) => `Dienst ${dauerText(minuten)} · Lea ${lea} Segen · Rahel ${rahel} Segen`, // ab 0.57.0, Jakob
    kartenWoherGewoehnlich: 'Karten gibt es durch Prestige, aus Truhen im Shop, aus dem Kollekten-Korb und von Daniel', // ab 0.18.0
  },

  // Fähigkeits-Titel der Charaktere (ab 0.32.0), steht auf der Karte über der Fähigkeit. Schlüssel = Charakter-id.
  // Gleiche Fähigkeit = gleicher Titel (Lukas will sie bei neuen Charakteren gezielt wiederverwenden).
  // Titel der alten 25 Charaktere: Vorschlag Claude; mose/salomo/ruth/paulus/josua: Wunsch Lukas (wörtlich).
  faehigkeiten: {
    hanna: 'Treuer Diener', johann: 'Treuer Diener', jonas: 'Treuer Diener', gerda: 'Treuer Diener', // Spenden + Tempo ihres Ministrys
    mia: 'Treuer Diener', lena: 'Treuer Diener', martha: 'Treuer Diener', tim: 'Treuer Diener',
    zachaeus: 'Treuer Diener', // ab 0.55.0 (Wunsch Lukas), vorher Stammgast
    maria: 'Gnade für alle', // alleMinistries: Spenden aller Ministries
    ester: 'Für eine Zeit wie diese', // alleGeschwindigkeit: Tempo aller Ministries
    david: 'Segensquelle', gabriel: 'Segensquelle', // zeitSegen: Segen nach Zeit
    daniel: 'Sterne zählen', abraham: 'Sterne zählen', // zeitKarten: Karten nach Zeit
    timotheus: 'Kollektenbote', // zeitSpenden: Spenden nach Zeit
    lazarus: 'Stammgast', // ministryBonus: Spenden eines Ministrys
    adam: 'Im Gleichschritt', jona: 'Im Gleichschritt', gideon: 'Im Gleichschritt', elia: 'Im Gleichschritt', // geschwindigkeitBonus: Tempo eines Ministrys
    eva: 'Süße Versuchung', // evaBoost: Tempo zum Antippen
    stephanus: 'Stille Zeugen', // alleOhne: Spenden aller Ministries ohne Lobpreis
    josef: 'Stütze der Familie', // mariaBonus: verstärkt Maria
    hirte: 'Nachtwache', // offlineBonus: Offline-Belohnung
    // Neue Charaktere (Wunsch Lukas, wörtlich)
    mose: 'Versorgung in der Wüste',
    salomo: 'Weisheit',
    ruth: 'Ähren sammeln',
    jesus: 'Wunder', // ab 0.53.0 (Wunsch Lukas)
    jahwe: 'Es werde …', // ab 1.0.0 (Idee J1, Go Lukas)
    geist: 'Pfingstfeuer', // ab 1.0.0 (Idee G2, Go Lukas)
    paulus: 'Mission',
    josua: 'Die Verteilung des verheißenen Landes an die Stämme',
    // ab 0.57.0 (Vorschlag Claude): Abel hat dieselbe Fähigkeit wie David → gleicher Titel
    kain: 'Bruderzwist',
    abel: 'Segensquelle',
    isaak: 'Die Brunnen',
    jakob: 'Sieben Jahre für Rahel',
    // ab 0.62.0 (Vorschlag Claude)
    aaron: 'Der grünende Stab',
    mirjam: 'Mirjams Lied',
    kalle: 'Malt alles bunt', // ab 0.83.0 Platzhalter (Vorschlag Claude, Lukas entscheidet)
  },
};
