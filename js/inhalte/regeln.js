// INHALT: Spielregeln, die für alle Ministries gelten.
// Nur Werte, keine Logik. Zum Anpassen einfach die Zahlen ändern.

export const REGELN = {
  fehlerHinweisAbBildern: 30, // ab 0.36.0 (B11): so viele Bilder hintereinander mit Fehler → Hinweis „Neu laden“ (Vorschlag Claude)
  // ab 0.35.2 (Bugfix, Vorschlag Claude): Event-Stand erst so viele Tage nach dem Event-Ende löschen (Schutz vor falsch gestellter Uhr)
  eventStandBehaltenTage: 7,
  // Rangliste und Spitzname (ab 0.12.0, Wunsch Lukas): Länge des Spitznamens und wie viele Plätze die Liste zeigt
  spitznameMin: 2,
  spitznameMax: 16,
  ranglisteAnzahl: 50,

  // Ab diesen Stufen gibt es einen Bonus (Ertrag ×2).
  // Danach geht es alle `bonusAbstandDanach` Stufen weiter (150, 200, 250 …).
  bonusStufen: [10, 25, 50, 100],
  bonusAbstandDanach: 50,
  bonusFaktor: 2,

  // Platz-Bonus (ab 0.9.0-5, Wunsch Lukas): je weiter hinten ein Ministry steht, desto mehr
  // Spenden bringt es. Platz 1 ×1, jeder weitere Platz +0,25 (Platz 7 ×2,5).
  platzBonusProPlatz: 0.25,

  // So viel Segen gibt jeder erreichte Bonus.
  segenProBonus: 1,

  // Level der Charaktere eines Ministrys (intern „Mitarbeiter“): ab 0.18.0 schon auf Level 1 Spenden ×1,3
  // (Wunsch Lukas, vorher ×1,0). Ab Level 2 gibt jedes Level abwechselnd
  // mehr Ertrag (gerade Level) und mehr Geschwindigkeit (ungerade Level).
  mitarbeiterStartLevel: 1,
  // ab 0.86.0 (Wunsch Lukas: Charakter-Karten bis Lv. 30, vorher 10). Lv. 11–30 steigern die Gabe nur noch mit
  // charakterSteigerungAb11 (½) der bisherigen Steigerung je Level (Vorschlag Claude, Lukas „Balance aber etwas“);
  // Tabellen-Gaben (David, Daniel …) haben eigene Einträge bis Lv. 30.
  mitarbeiterMaxLevel: 30,
  charakterVollBisLevel: 10,
  charakterSteigerungAb11: 0.5,
  // Normale Mitarbeiter (Hanna, Gerda …) ab Lv. 11 (ab 0.86.0, Vorschlag Claude): weiter abwechselnd, aber kleiner
  mitarbeiterErtragFaktorAb11: 1.2,
  mitarbeiterGeschwindigkeitFaktorAb11: 1.1,
  // ab 0.57.0 (Wunsch Lukas: Karten leveln kostet Segen, steigend pro Level; Werte Vorschlag Claude):
  // Charakter-Karte: Level × proLevel × Seltenheits-Faktor, Ministry-Karte: Level × ministryProLevel (je aufgerundet)
  kartenLevelSegen: {
    proLevel: 1,
    ministryProLevel: 0.5,
    seltenheit: { gewoehnlich: 1, selten: 1.5, sehrSelten: 1.5, ultraSelten: 2, episch: 2, legendaer: 3 },
  },
  mitarbeiterStartErtrag: 1.3,    // ab 0.18.0 (Wunsch Lukas): Spenden ×1,3 schon auf Level 1
  mitarbeiterErtragFaktor: 2,     // Spenden pro Durchlauf ×2 (ab 0.18.0, Wunsch Lukas; vorher ×1,5)
  mitarbeiterGeschwindigkeitFaktor: 1.8, // ab 0.20.0 ×1,8 (Wunsch Lukas; vorher ×2, davor Dauer ×0,9)

  // Karten-Level (ab 0.8.0): Ein Level steigt nicht mehr mit Segen, sondern mit gesammelten Karten derselben Art.
  // Gilt für Ministry- und Charakter-Karten. Eintrag 1 = Karten für Level 2, Eintrag 2 = für Level 3 …
  // Überzählige Karten zählen fürs nächste Level. (Entscheidung Lukas, 28.11.2026)
  kartenFuerLevel: [5, 8, 12, 16, 20, 25, 30, 40, 50,
    // ab 0.22.0 (Wunsch Lukas: Ministries bis Lv. 30; Werte Vorschlag Claude): Lv. 11–30. Charaktere bleiben bei mitarbeiterMaxLevel.
    60, 70, 80, 90, 100, 115, 130, 145, 160, 175, 200, 225, 250, 275, 300, 330, 360, 390, 420, 450],
  // ab 0.35.1: höchstes Ministry-Karten-Level (vorher Länge von karte.level je Ministry). Höher setzen = kartenFuerLevel
  // um die Kartenzahlen der neuen Level verlängern (Test prüft das); die Gaben wachsen ohne Obergrenze bei 30 weiter.
  ministryMaxLevel: 30,
  // ab 0.32.0: eigene Kartenzahlen je Seltenheit (gleiche Mechanik, nur andere Zahlen). Fehlt eine Seltenheit, gilt kartenFuerLevel.
  // Episch (Wunsch Lukas: Karten sind sehr selten, deshalb kleine Zahlen; Werte Vorschlag Claude): 1 Karte je Level → Lv. n = n Karten insgesamt.
  kartenFuerLevelJeSeltenheit: {
    // ab 0.86.0 (Wunsch Lukas): Lv. 11–20 je 2 Karten, Lv. 21–30 je 3 Karten
    episch: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    // Legendär (ab 0.53.0, Wunsch Lukas „ja, wie Episch“): 1 Karte je Level; ab 0.86.0 wie Episch
    legendaer: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  },
  // ab 0.86.0 (Wunsch Lukas: „weniger steil“ als die Ministries; Werte Vorschlag Claude): Charakter-Karten bis Lv. 10 wie
  // kartenFuerLevel, Lv. 11 = 55 Karten, je Level +5 bis 150 (Lv. 30). Episch/Legendär: kartenFuerLevelJeSeltenheit.
  kartenFuerLevelCharakter: [5, 8, 12, 16, 20, 25, 30, 40, 50,
    55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150],

  // Karten pro Prestige, zufällig auf die freigeschalteten Karten verteilt (Entscheidung Lukas, 28.11.2026).
  prestigeKarten: 15,
  // ab 0.17.0 (Wunsch Lukas: kleine Chance auf Selten und Sehr Selten beim Prestige), Werte Vorschlag Claude:
  // Chance je Prestige-Karte. Bei 15 Karten ≈ 26 % auf mindestens eine seltene, ≈ 7 % auf eine sehr seltene.
  prestigeSelteneChance: 0.02,
  prestigeSehrSelteneChance: 0.005,
  // ab 0.20.0 (Wunsch Lukas: Ultra Selten auch beim Prestige), Wert Vorschlag Claude: 0,1 % je Prestige-Karte,
  // bei 15 Karten ≈ 1,5 % pro Prestige. Sonst gibt es ultra seltene Karten nur aus der Silbertruhe.
  prestigeUltraSelteneChance: 0.001,
  // ab 0.23.0 (Wunsch Lukas): die Chancen auf Selten, Sehr Selten und Ultra Selten steigen mit jedem Prestige, mit der Zeit langsamer:
  // Faktor = 1 + prestigeChanceMaxPlus × (1 − e^(−Prestiges / prestigeChanceTempo)). Bei 20 Prestiges ≈ ×1,63, am Ende höchstens ×2.
  prestigeChanceMaxPlus: 1,
  prestigeChanceTempo: 20,
  // ab 0.23.0 (Wunsch Lukas): AUTO-Preis eines Platzes = der größere von festem Platzpreis und autoSekunden × Einkommen pro Sekunde
  // (alle gebauten Ministries, auch ohne AUTO). Die Schwierigkeit pro Platz wird beim Prestige zufällig, aber ausgewogen gezogen
  // (Platz 1 immer leicht, der Rest gleichmäßig leicht/mittel/knifflig).
  autoSekunden: { leicht: 0, mittel: 120, knifflig: 600 },

  // Chance pro Bonus auf 1 Karte des Ministrys, das den Bonus erreicht (Vorschlag Claude: 25 %).
  bonusKarteChance: 0.25,

  // Prestige: geht, sobald das Ministry auf dem höchsten Platz (Platz 7) diese Stufe erreicht hat
  // (ab 0.11.0, Entscheidung Lukas, 29.11.2026; vorher: Kontostand über den Baukosten von Platz 7).
  prestigeAbStufe: 10,
  // ab 0.38.0 (Feedback #2, Wunsch Lukas: „+0,2 % pro Stufe bis max 100 %, auf alles, auch Kartenanzahl“): jede Stufe des
  // Ministrys auf dem höchsten Platz über prestigeAbStufe erhöht Segen und Karten des Prestiges um diesen Anteil.
  // Stufe 20 = +2 %, 60 = +10 %, 510 = +100 % (Deckel). Gerundet wird auf ganze Segen/Karten.
  prestigeBonusProStufe: 0.002,
  prestigeBonusMax: 1,
  // ab 0.67.0 (Wunsch Lukas 08.12.2026): Meilenstein-Truhen – zusätzlich zur Prestige-Belohnung eine geschenkte Truhe
  // (ohne Preis, zählt nicht für die Episch-/Legendär-Garantie). Wer schon darüber ist, holt sie im Prestige-Fenster ab.
  meilensteinTruhen: [
    { prestige: 10, truhe: 'silber' },
    { prestige: 20, truhe: 'silber' },
    { prestige: 30, truhe: 'silber' },
    { prestige: 40, truhe: 'silber' },
    { prestige: 50, truhe: 'gold' },
  ],
  // ab 0.38.0 (Wunsch Lukas): so viele Charaktere wählt man auf der Seite „Neuer Durchlauf“; die anderen spielen nicht mit.
  charakterAuswahlAnzahl: 5,
  // ab 1.4.0 (Wunsch Lukas 15.12.2026): gespeicherte Vorlagen (Ministries + Charaktere) auf „Neuer Durchlauf“, für alle
  vorlagenMax: 5,
  vorlageNameMax: 20, // Zeichen im Namen einer Vorlage (Vorschlag Claude)
  // Spenden, Stufen und AUTO werden zurückgesetzt, danach werden
  // die Ministries neu gezogen. Segen pro Prestige = segenGrund + segenProPrestige × (Nummer
  // dieses Prestiges), also 6, 7, 8 … (Entscheidung Lukas, 28.11.2026).
  prestigeSegenGrund: 5,

  // Schwierigkeit pro Prestige (ab 0.19.0, Lukas 29.11.2026: „ein leichter Fortschritt soll spürbar sein,
  // am Ende darf es nicht zu schnell gehen“). Beim Prestige bekommt jeder Platz einen Kostenfaktor:
  // Kartenstärke des dort gezogenen Ministrys hoch diesen Wert. Kartenstärke = Faktor auf die Spenden pro Sekunde
  // aus Ministry-Karte, Charakter, Maria, Lazarus/Zachäus. Er gilt für Bauen, Stufen und AUTO und bleibt den
  // ganzen Durchlauf fest. 1 = Karten bringen gar keinen Zeitgewinn, kleiner = mehr Zeitgewinn.
  // Wert 0,9 aus der Simulation (npm run sim:prestige, Vorschlag Claude): Viel-Spieler ca. 23 h → 12–13 h,
  // pendelt sich dort ein, weil die Karten irgendwann voll sind.
  // ab 0.33.0 (Balancing-Chat, Go Lukas): 1 statt 0,9 – live und in der Simulation lagen spätere Prestiges bei 4–14 h statt der
  // gewünschten ca. 24 h. Sim mit 1: Prestige 6–30 ca. 23–24 h, 31–60 ca. 29–31 h (Viel-Spieler).
  kostenStaerkeHochzahl: 1,
  // ab 1.5.1 (Hotfix): Charaktere zählen gedämpft in die Platzkosten – ihr Anteil an der Kartenstärke hoch diese Zahl
  // (0 = gar nicht, wie 1.3.0; 1 = voll, wie vor 1.3.0). Vorschlag Claude, siehe docs/BALANCING-PRUEFEN.md.
  kostenCharakterHochzahl: 0.75,
  // ab 1.25.2 (Wunsch Lukas 25.12.2026: Prestiges sollen je nach Spielzeit 16–26 h dauern): Kosten nach der Stärke der ganzen
  // Aufstellung. Stärke = Mittel (geometrisch) der Charakter-Anteile aller Plätze, egal auf welchem Platz sie stehen.
  // Bauen, Stufen und AUTO × (Stärke / frei) ^ hochzahl, bis „frei“ = 1, höchstens × max
  // (sonst wären noch stärkere Karten langsamer); fest für den Durchlauf. Werte Vorschlag Claude (Simulation).
  kostenAufstellung: { frei: 6, hochzahl: 1.8, max: 6 },
  // ab 1.25.3: „Empfohlen“ stellt auf den höchsten Platz kein Ministry, dessen Charaktere mehr als so oft stärker sind als beim
  // schwächsten der Auswahl (js/logik/pruefungen.js → empfohleneAuswahl). Vorschlag Claude.
  empfohlenObenAnteil: 1.5,
  // ab 1.6.0 (Wunsch Lukas 16./17.12.2026, „nur wenig“, Auswahl „+3 % je Level“): Ministry-Karten-Level verteuert die
  // Stufen (nicht Bauen/AUTO) linear: × (1 + Wert × (Level − 1)) → Lv. 10 ×1,27, Lv. 30 ×1,87. 0 = aus.
  // Andere Werte ausprobieren: KARTEN_LEVEL=0.05 npm run sim:prestige
  kostenKartenLevelProLevel: 0.03,
  // ab 0.33.0 (Wunsch Lukas: erstes Prestige nach wenigen Stunden): im allerersten Durchlauf (noch kein Prestige)
  // kosten Bauen, Stufen und AUTO nur diesen Anteil. 1 = kein Rabatt. Wert aus der Simulation (npm run sim:prestige).
  // 0,05: Viel-Spieler 17 h → ca. 8,6 h (rund 90 min aktiv), Wenig-Spieler 2,4 Tage → 20 h; echte Spieler sind bisher schneller als die Sim.
  ersterLaufKostenFaktor: 0.05,
  prestigeSegenProPrestige: 1,

  // Offline-Einnahmen (nur automatisierte Ministries) höchstens so viele Stunden.
  offlineMaxStunden: 8,
  // ab 0.24.0 (Wunsch Lukas): Offline gibt es nur noch diesen Anteil des Ertrags; der Hirte (Event-Charakter) erhöht ihn.
  offlineAnteil: 0.5,
  offlineAnteilMaxGabenNeu: 1.3, // ab 0.88.1 (Wunsch Lukas, Schalter „gabenneu“): Offline-Anteil höchstens 120 % (sonst 100 %); ab 1.2.0 (Wunsch Lukas) 130 % = Hirte Lv. 30
  // ab 0.55.0 (Wunsch Lukas): Lücken kürzer als so viele Sekunden (Ruckler, kurz weggewischt) zählen voll wie online;
  // erst ab hier gilt offlineAnteil. Vorher galt der Anteil schon ab 1 s.
  offlineAnteilAbSek: 10,
  // ab 0.46.0 (Wunsch Lukas, Wert Vorschlag Claude): Einmal-Gutschriften (Segen, Spenden-Belohnungen, Offline) werden um höchstens
  // diesen Anteil aufgerundet, damit der neue Kontostand eine „67“ zeigt (js/logik/schnapszahl.js). 0 = aus.
  schnapszahlMaxAufschlag: 0.05,
  // ab 0.24.0 (Event-Rangliste): gesammelte Sterne höchstens so oft an den Server melden (dazu beim Verlassen sofort)
  eventMeldenAlleSek: 60,
  // Meldung "Willkommen zurück" erst, wenn man mindestens so viele Sekunden weg war.
  // Kürzer weg: keine Meldung, die Spenden kommen trotzdem dazu.
  offlineMeldungAbSekunden: 60,

  // Ring über dem Ministry (ab 0.7.0, Wunsch Lukas): Ist ein Durchlauf kürzer als so viele
  // Sekunden, läuft der Ring nicht mehr, sondern leuchtet nur noch (Vorschlag Claude: 0,5 s,
  // darunter würde er nur noch flackern). Aussehen in design/ (--ring-leuchten).
  ringLeuchtenUnterSek: 0.5,

  // Alle wie viele Sekunden automatisch gespeichert wird.
  speichernAlleSek: 5,
  speicherVollHinweisAb: 3, // ab 0.40.3 (Stabilitäts-Check): nach so vielen gescheiterten Speicher-Versuchen in Folge einmal warnen
  minispielSpeichernMs: 1000, // ab 1.34.0 (Prüfung): in Event-Minispielen höchstens so oft speichern (beim Schließen, Fertig und Verlassen sofort)
  // Ab 0.17.0: Liegt zwischen zwei Bildern der Spielschleife mehr als so viele Sekunden echte Zeit
  // (App war weg, ohne dass iOS es gemeldet hat), wird die Zeit wie nach dem Weglegen nachgeholt.
  lueckeNachholenAbSek: 2,
  // Alle wie viele Sekunden zusätzlich eine Sicherungskopie geschrieben wird (ab 0.7.0).
  // Ist der Spielstand einmal kaputt, wird sie beim Start genommen.
  sicherungAlleSek: 60,
  // Ab 0.54.0: so viele Tagessicherungen bleiben auf dem Gerät (eine je Kalendertag, an dem gespielt wurde). Vorschlag Claude.
  tagesSicherungen: 5,

  // Seltenheitsstufen der Karten, von gewöhnlich aufwärts. Jede Karte trägt ihre Stufe
  // in ihrer Datei (seltenheit: '…'). Namen in texte.js, Aussehen in design/aussehen.js.
  // Weitere Stufen legt Lukas später fest. „selten“ ab 0.8.0-3 (Wunsch Lukas, erste Karte: Maria).
  // „sehrSelten“ ab 0.15.0 (Wunsch Lukas, erste Karte: Abraham).
  // „ultraSelten“ ab 0.20.0 (Wunsch Lukas, erste Karte: Elia; lava-artige Karte).
  // „episch“ ab 0.32.0 (Wunsch Lukas, erste Karten: Mose, Paulus; Full-Art-Karte).
  // „legendaer“ ab 0.53.0 (Wunsch Lukas, erste Karte: Jesus; nur aus der Goldtruhe, stärker animierte Full-Art-Karte).
  seltenheiten: ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten', 'episch', 'legendaer'],
  // Seltene Ministry-Karten (ab 0.16.0, Lukas: +10 %): Ertrag und Geschwindigkeit der Karte ×Faktor,
  // und jedes Karten-Level noch einmal ×Faktor (bessere Skalierung).
  ministrySeltenFaktor: { gewoehnlich: 1, selten: 1.1, sehrSelten: 1.1, ultraSelten: 1.1, episch: 1.3, legendaer: 1.1 }, // ultraSelten ab 0.20.0, episch ab 0.32.0; ab 1.12.0 episch 1,3 (Jüngerschaftsschule, Vorschlag Claude, Go Lukas)

  // Bibel-Karren (ab 0.15.0, Wunsch Lukas 29.11.2026): erscheint so viele Sekunden nach dem letzten Einsammeln
  // auf dem Weg (Countdown unsichtbar) und bringt beim Antippen so viel Segen.
  karrenAbstandSek: 3600,
  karrenSegen: 5, // ab 0.20.0 (Wunsch Lukas; vorher 2)

  // Pfarrer auf der Straße (ab 0.29.0, Wunsch Lukas 01.12.2026): läuft alle pfarrerAbstandSek die Straße hinunter,
  // Antippen bringt pfarrerSegen Segen, danach kommt er pfarrerPauseSek lang nicht.
  // Pause ab 0.33.0 (Balancing-Chat, Go Lukas): 1800 statt 600 – mit 10 min waren es bis ca. 55 Segen pro Stunde (Karren: 5).
  pfarrerAbstandSek: 300,
  pfarrerPauseSek: 1800,
  pfarrerSegen: 5, // ab 0.35.0 (Wunsch Lukas 02.12.2026 „man bekommt zu schnell Segen“, Go Lukas; Wert Vorschlag Claude): 5 statt 10
  pfarrerGangMaxSek: 900, // so lange nach dem Losgehen zählt ein Antippen höchstens (länger dauert kein Gang; Annahme Claude)

  // Tempo-Knopf (ab 0.17.0, Wunsch Lukas 29.11.2026): alle Ministries auf den Plätzen laufen
  // tempoDauerSek lang tempoFaktor-mal so schnell, danach tempoAbklingSek Abklingzeit.
  tempoFaktor: 3, // ab 0.20.0 (Wunsch Lukas; vorher 2)
  tempoDauerSek: 60,
  tempoAbklingSek: 300,

  // Rückenwind (ab 1.32.1, Gabe des Missionsfliegers, Go Lukas 29.12.2026, Zahlen Vorschlag Claude): alle abstandSek Sekunden fliegt er
  // über die Karte, anflugSek später laufen alle Ministries faktor-mal so schnell. Wie lange: Stärke der Gabe (js/inhalte/pruefungen.js).
  rueckenwind: { abstandSek: 600, anflugSek: 2, faktor: 3 },

  // Level-Rahmen (ab 0.6.0): Farbe des Kartenrahmens je nach Karten-Level.
  // ab = ab welchem Level die Stufe gilt. Farben und Animation in design/ (thema.css, elemente.css).
  // Gilt für Ministry- und Charakter-Karten. Die Seltenheit zeigt sich später NICHT über den Rahmen.
  // Sichtbarer Fortschritt der Ministries (ab 0.22.0, Wunsch Lukas): ab diesem Karten-Level zeigt das Gebäude
  // ein ausgebautes, geschmücktes Bild (assets/ministries/<id>/<datei>.webp; fehlt es, bleibt gebaeude.webp).
  // Weitere Stufen später einfach unten anhängen (ab aufsteigend), z. B. { ab: 20, datei: 'gebaeude-20' }.
  ministryLook: [
    { ab: 10, datei: 'gebaeude-10' },
  ],

  levelRahmen: [
    { ab: 1, stufe: 'bronze' },
    { ab: 10, stufe: 'silber' },
    { ab: 20, stufe: 'gold' },
    { ab: 30, stufe: 'smaragd' },
    { ab: 40, stufe: 'amethyst' },
    { ab: 50, stufe: 'regenbogen' },
  ],
  // ab 0.57.0 (Wunsch Lukas, Wert Vorschlag Claude): „Gott Abrahams, Isaaks und Jakobs“ – sind alle drei auf dem Feld,
  // wirken ihre Gaben × faktor (Abraham: Wartezeit ÷ faktor, Isaak: Brunnen-Bonus × faktor, Jakob: Belohnungen × faktor).
  // ab 0.62.0 (Wunsch Lukas, Wert Vorschlag Claude): Liste. „geschwister“ = Mose, Aaron und Mirjam (Micha 6,4):
  // Mose mehr Manna, Aaron Wartezeit ÷ faktor, Mirjam Tempo × faktor. Texte: TEXTE.karten.familien[id].
  familienBoni: [
    { id: 'erzvaeter', ids: ['abraham', 'isaak', 'jakob'], faktor: 1.25 },
    { id: 'geschwister', ids: ['mose', 'aaron', 'mirjam'], faktor: 1.25 },
  ],
  // ab 1.43.0 (Wunsch Lukas): Ideen für Minispiele. Der Server prüft und zahlt selbst (supabase-1.43.0-spielideen.sql), Zahlen dort gleich halten
  spielidee: { maxZeichen: 1000, proTag: 3, segen: 500 },
  feedbackMaxZeichen: 500, // Feedback-Button (ab 0.23.0): höchstens so viele Zeichen (Entscheidung Lukas); Server prüft dasselbe
};
