// INHALT: Texte – Update-Meldung und Neuigkeiten (bei jedem Update oben eine Version ergänzen).
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.

// Stichpunkte 0.38.0 (Vorschlag Claude), auch für 0.39.0 gezeigt
const NEU_0380 = [
  'Wähle nach dem Prestige 5 Charaktere für deinen Durchlauf',
  'Prestige-Bonus: Jede Stufe über 10 im letzten Ministry bringt mehr Segen und Karten',
  'MAX-Knopf zeigt jetzt Stufen und Preis',
  'Album: Seltenheiten zuklappen, nicht gefundene Karten ausblenden',
];

export const TEXTE_NEUIGKEITEN = {
  // ab 0.40.1 (Wunsch Lukas): Nach einem Update nur noch ein kleiner Hinweis oben, verschwindet von selbst.
  update: {
    // ab 0.89.0: Hinweis „Spiel aktualisiert“ (titel/text) entfernt (Wunsch Lukas)
    // Bis 0.40.0 gab es pro Version ein Fenster mit Stichpunkten (nur noch als Archiv, wird nicht mehr gezeigt).
    // ab 0.26.0: Stichpunkte pro Version (Schlüssel = Version ohne „-n“). Vorschlag Claude, Lukas passt an.
    neuigkeiten: {
      '0.39.0': NEU_0380,
      '0.38.0': NEU_0380,
      '0.37.0': [ // Vorschlag Claude
        'Neues Sammelalbum: alle Karten auf einen Blick, nach Seltenheit sortiert',
        'Fehlende Karten siehst du als Schatten – kannst du alle finden?',
        'Goldener Knopf zeigt sofort, welche Karten aufsteigen können',
      ],
      '0.36.1': [ // Vorschlag Claude
        'Profil in der Rangliste: Die besten Karten sind jetzt nach Seltenheit sortiert',
      ],
      '0.36.0': [ // Vorschlag Claude (gesammelter Hinweis für das ganze Aufräum-Update, Wunsch Lukas)
        'Großes Aufräumen: viele kleine Fehler behoben, das Spiel läuft stabiler und spart Akku',
        'Mehr Schutz für Konto und Rangliste',
        'Updates laden nur noch, was sich geändert hat',
      ],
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

  // ab 0.40.1 (Wunsch Lukas): großes Fenster „Neuigkeiten“ NUR nach Lukas' Freigabe. Zum Rausbringen: id neu setzen
  // (z. B. '2026-12-05') und punkte eintragen – jedes Gerät zeigt sie genau einmal. id: null = keine Meldung.
  neuigkeitenMeldung: {
    titel: 'Version 1.0 - Es werde Licht.',
    knopf: 'OK',
    // ab 1.0.0 (Wunsch Lukas 14.12.2026, Text von Lukas wörtlich): nur bei Schalter 'dreieinigkeit' (erst Tester, dann alle),
    // eigenes mystisches Design (klasse → design/elemente-*-dreieinigkeit.css)
    // Vorher 0.78.1: neue Vögel; 0.77.0: Vogelbuch; 0.72.0: Party-Vögel; 0.67.0: Diamanttruhe weg (top3, Namen vom Server)
    id: '1.0.0',
    schalter: 'dreieinigkeit',
    klasse: 'neuigkeit-licht',
    einleitung: 'Gott ist drei in eins.',
    punkte: [
      'Jahwe, der Schöpfergott (legendär). Er schafft dir ein weiteres, besonderes Ministry!',
      'Heiliger Geist, Gott in uns (legendär). Halte die Flamme am Brennen!',
      'Die Dreieinigkeit: Vereine alle drei bis 31.12. und erhalte einen Profil-Hintergrund und einen besonderen Ladebildschirm.',
      'Übrigens: Wenn es dunkel wird, regt sich etwas über den Event-Welten. Wer nachts oder in der Dämmerung hinsieht, entdeckt dort jetzt öfter seltene Flügel, als in der Hauptwelt.',
    ],
  },

  // ab 1.4.2 (Wunsch Lukas 15.12.2026): Fenster „Neuer Charakter – zeitlich begrenzt“ (Limited-Banner wie in Gacha-/Idle-Games).
  // Kommt nur, solange das Event des Charakters läuft, pro Gerät einmal (eigener Merker, unabhängig von neuigkeitenMeldung).
  // id: null = keine Meldung. Texte Vorschlag Claude. f = Faktor der Fähigkeit auf Lv. 1 (aus js/inhalte/mitarbeiter/).
  charakterMeldung: {
    id: 'kalle-2026',
    charakter: 'kalle',
    klasse: 'cm-kritzel',
    band: 'Zeitlich begrenzt',
    neu: 'NEU',
    faehigkeit: (f) => `Alle Ministries ×${f} schneller`,
    nochTage: (tage, stunden) => `Noch ${tage} T ${stunden} Std`,
    nochStunden: (stunden) => `Noch ${stunden} Std`,
    nochKurz: 'Endet gleich',
    punkte: ['Nur jetzt in allen Truhen', 'Top 3 im Event: Kalle-Karten obendrauf'],
    knopf: 'Zum Shop',
    spaeter: 'Später',
  },

  // Neuigkeiten in den Einstellungen (ab 0.21.0, Wunsch Lukas: kurz und knapp, nur sehr große Funktionen,
  // aber jeden Charakter, sonst „Performance“ oder „Design“). Neueste Version zuerst.
  // ab 0.44.0 (Wunsch Lukas): jeder neue Eintrag bekommt zeit = Live-Datum und -Uhrzeit kurz („TT.MM.JJ, HH:MM“); ältere ohne.
  // Bei jedem Update oben eine Version ergänzen (Quelle der Einträge: Vorschlag Claude aus ARCHITEKTUR.md und Git-Verlauf).
  neuigkeiten: {
    titel: 'Neuigkeiten',
    aufklappen: 'Aufklappen',
    zuklappen: 'Zuklappen',
    version: (v, zeit) => (zeit ? `Version ${v} · ${zeit}` : `Version ${v}`),
    aktuelleVersion: (v) => `Aktuelle Version: ${v}`, // ab 0.22.0 (Wunsch Lukas): oben bei den Neuigkeiten, damit man einen Hotfix sieht
    versionen: [
      { version: '1.11.1', zeit: '20.12.26, 15:02', punkte: ['Gebäude verschwinden nach dem Drehen des Handys nicht mehr'] }, // Hotfix, Text Vorschlag Claude, Okay Lukas 20.12.2026 (Wunsch: mit Eintrag) (Zeit = Pages-Deployment)
      { version: '1.11.0', zeit: '19.12.26, 19:42', punkte: ['Vorbereitung Event'] }, // Text Vorschlag Claude (wie 1.10.0, kein Spoiler), Okay Lukas 19.12.2026 (Zeit = Pages-Deployment)
      { version: '1.10.0', zeit: '19.12.26, 18:06', punkte: ['Vorbereitung Event'] }, // Text Lukas 19.12.2026 (kein Spoiler) (Zeit = Pages-Deployment)
      { version: '1.9.0', zeit: '17.12.26, 23:18', punkte: ['Vorbereitung Umzug auf idlechurch.de'] }, // Text Vorschlag Claude, Okay Lukas 17.12.2026 (Zeit = Pages-Deployment)
      { version: '1.8.0', zeit: '17.12.26, 08:26', punkte: ['Vorbereitung Account-Umzug auf neue Page'] }, // Text Lukas 17.12.2026 (vorher Vorschlag Claude) (nur Balancing-Werkzeuge, Spieler merken nichts)
      { version: '1.7.0', zeit: '17.12.26, 07:40', punkte: ['Der Mond klebt nachts nicht mehr am Bildschirm – er steht jetzt am Himmel über deiner Kirche und wandert beim Scrollen mit'] }, // Vorschlag Claude (Feedback #23; Zeit = Pages-Deployment)
      { version: '1.6.0', zeit: '17.12.26, 06:07', punkte: ['Höhere Kartenlevel machen die Stufen ihres Ministrys teurer (+3 % je Level)'] }, // Text Vorschlag Claude, Okay Lukas 17.12.2026 (Zeit = Pages-Deployment)
      { version: '1.5.2', zeit: '16.12.26, 08:27', punkte: ['Großer Check: viele kleine Fehler behoben', 'Josuas gefallene Mauern bleiben nach dem Neuladen', 'Event-Belohnungen kommen jetzt zuverlässig an', 'Kurze Pausen: die ersten 10 Sekunden zählen immer voll', 'Jahwes erschaffenes Ministry kostet jetzt wie ein normaler Platz', 'Spielstand-Sicherung und Koop stabiler'] }, // Vorschlag Claude, Go Lukas 16.12.2026 (nachgetragen mit 1.5.2-2)
      { version: '1.5.0', zeit: '15.12.26, 22:56', punkte: ['Hinter den Kulissen: Vorbereitungen für ein neues Event'] }, // Vorschlag Claude (verrät das Event nicht, Schalter nur Tester)
      { version: '1.4.2', zeit: '15.12.26, 22:49', punkte: ['Neues Fenster stellt zeitlich begrenzte Charaktere vor – gerade Kritzel-Kalle'] }, // Vorschlag Claude
      { version: '1.4.0', zeit: '15.12.26, 21:39', punkte: ['Neu auf „Neuer Durchlauf“: Speichere bis zu 5 eigene Vorlagen aus Ministries und Charakteren und lade sie beim nächsten Prestige mit einem Tipp'] }, // Vorschlag Claude
      { version: '1.3.0', zeit: '15.12.26, 21:15', punkte: ['Deine Charaktere machen die Ministries nicht mehr teurer – vor allem das 7. Ministry wird dadurch günstiger'] }, // Vorschlag Claude (Zeit vorab geschätzt)
      { version: '1.2.0', zeit: '14.12.26, 19:44', punkte: ['Neuer Pass „Die Jagd nach der Dreieinigkeit“ – startet, sobald dein alter Pass endet, mit stärkeren Belohnungen', 'Nicht abgeholte Belohnungen aus dem alten Pass bekommst du automatisch', 'Isaak gräbt mehr Brunnen', 'Offline gibt es jetzt bis zu 130 %', 'Fenster wirken beim Laden ruhiger'] }, // Vorschlag Claude
      { version: '1.1.0', zeit: '14.12.26, 09:49', punkte: ['Jesus ist stärker: sein Wunder spult länger vor und ist schneller wieder bereit'] }, // Vorschlag Claude (Heiliger Geist bewusst nicht erwähnt, solange Schalter dreieinigkeit nur für Tester an ist)
      { version: '1.0.0', zeit: '14.12.26, 09:17', punkte: ['Die Datenschutzerklärung erklärt jetzt auch den Koop-Modus und den Koop-Chat', 'Vorbereitungen für etwas Großes'] }, // Vorschlag Claude (Dreieinigkeit bewusst nicht verraten, solange der Schalter nur für Tester an ist)
      { version: '0.98.0', zeit: '12.12.26, 11:45', punkte: ['Die Figuren auf dem Marktplatz reden jetzt mehr wie sie selbst und wiederholen sich seltener', 'Nachts gibt es auf dem Marktplatz noch mehr zu entdecken'] }, // Vorschlag Claude (Nacht-Deko bewusst nicht im Detail verraten)
      { version: '0.96.1', zeit: '12.12.26, 01:58', punkte: ['Nachts leuchten jetzt die Fenster deiner Gebäude, und über dem Marktplatz hängen Lichterketten', 'Öffnest du das Spiel nachts, ist es sofort Nacht – ohne kurzes Tageslicht'] }, // Vorschlag Claude (Zeit vorab geschätzt)
      { version: '0.92.0', zeit: '11.12.26, 09:27', punkte: ['Neue Updates kündigen wir dir jetzt in einem eigenen Update-Fenster an'] }, // Vorschlag Claude (Event-Kalender bewusst nicht erwähnt, solange der Schalter nur für Tester an ist)
      { version: '0.90.0', zeit: '10.12.26, 23:43', punkte: ['Vorbereitungen für das nächste Mini-Event'] }, // Vorschlag Claude (Event bewusst nicht verraten, solange der Schalter nur für Tester an ist)
      { version: '0.89.0', zeit: '10.12.26, 23:30', punkte: ['Trades lohnen sich mehr: bessere Kurse, bis zu 5 Karten je Seite und öfter die Karte, die dir zum nächsten Level fehlt', 'Sprechende Charaktere melden sich seltener, dafür mit besseren Sprüchen', 'Updates unterbrechen dein Spiel nicht mehr – sie kommen beim nächsten Öffnen'] }, // Vorschlag Claude
      { version: '0.85.0', zeit: '10.12.26, 21:36', punkte: ['Neu in den Einstellungen: „Rechtliches“ mit Impressum, Datenschutz und Nutzungsbedingungen'] }, // Vorschlag Claude
      { version: '0.83.0', zeit: '10.12.26, 20:34', punkte: ['Vorbereitungen für das nächste Mini-Event', 'Kleine Fehler im Shop behoben'] }, // Vorschlag Claude (Event bewusst nicht verraten, solange der Schalter aus ist)
      { version: '0.78.0', zeit: '10.12.26, 18:01', punkte: ['12 neue Vogelarten in zwei neuen Kapiteln des Vogelkunde-Buchs – halte die Augen offen', 'Erfolg „Entdeckte Vogelarten“: weniger Stufen, dafür mehr Segen pro Stufe'] }, // Vorschlag Claude (wann die Vögel fliegen, bewusst nicht verraten; 0.77.1 Hotfix ohne Eintrag)
      { version: '0.77.0', zeit: '10.12.26, 17:22', punkte: ['Vogelkunde-Buch übersichtlicher: Filter für gefundene und fehlende Vögel, Kapitel zum Auf- und Zuklappen', 'Hochscrollen und „Zurück“ schließen das Buch nicht mehr aus Versehen'] }, // Vorschlag Claude
      { version: '0.76.0', zeit: '10.12.26, 16:43', punkte: ['Wir können dir jetzt kurze Ja/Nein-Fragen schicken, z. B. ob ein gemeldeter Fehler bei dir behoben ist'] }, // Vorschlag Claude
      { version: '0.75.0', zeit: '10.12.26, 12:48', punkte: ['Danke fürs Spielen! Eingeloggte Spieler bekommen ein Booster-Pack mit 5 Karten zum Aufreißen – mit etwas Glück ist eine epische dabei'] }, // Vorschlag Claude
      { version: '0.74.0', zeit: '09.12.26, 22:20', punkte: ['Sprechende Charaktere reden verständlicher und kennen das Spiel besser', 'Jeder Charakter sagt nur noch seine eigenen Sätze'] }, // Vorschlag Claude
      { version: '0.73.0', zeit: '09.12.26, 21:46', punkte: ['Sprechende Charaktere: deine Mitarbeiter auf dem Feld kommentieren, was du gerade machst (nur eingeloggt, abschaltbar in den Einstellungen)'] }, // Vorschlag Claude
      { version: '0.72.0', zeit: '09.12.26, 18:27', punkte: ['6 Party-Vögel mit Accessoire fliegen nur auf der Map der 48-Stunden-Events', 'Neues Kapitel „Party-Gäste“ im Vogelkunde-Buch'] }, // Vorschlag Claude
      { version: '0.71.0', zeit: '09.12.26, 15:26', punkte: ['Quests haben klarere Namen, damit du sofort weißt, was zu tun ist'] }, // Vorschlag Claude
      { version: '0.70.0', zeit: '09.12.26, 11:22', punkte: ['Mose hat ein neues Aussehen: mit Gesetzestafeln, und seine epische Karte zeigt ihn am Berg Sinai'] }, // Vorschlag Claude
      { version: '0.69.0', zeit: '09.12.26, 10:49', punkte: ['Eisdisco: Platz 1 bis 3 bekommen zusätzlich Isaak und Jakob, Platz 1 und 2 auch Abraham, Platz 1 auch Josua, Aaron und Mose', 'Spielstand im Konto noch sicherer: bei schlechtem Netz geht kein Fortschritt mehr verloren', 'Viele kleine Fehler behoben, schont den Akku'] }, // Vorschlag Claude
      { version: '0.68.0', zeit: '09.12.26, 09:31', punkte: ['4 neue Quests: Pfarrer einsammeln, Vögel antippen, Tempo-Knopf nutzen und Kollekten-Korb leeren'] }, // Vorschlag Claude
      { version: '0.67.0', zeit: '09.12.26, 09:02', punkte: ['Meilenstein-Truhen: Silbertruhe bei Prestige 10, 20, 30 und 40, Goldtruhe bei Prestige 50', 'Die Diamanttruhe ist wieder weg'] }, // Vorschlag Claude
      { version: '0.65.0', zeit: '08.12.26, 22:39', punkte: ['Neues Mini-Event: die Eisdisco, 09.12. 18 Uhr bis 11.12. 18 Uhr', 'Mit Schlittschuh-Arena, Glitzer-Lichtshow und Punschbar'] }, // Vorschlag Claude (0.65.1 und 0.66.0 ohne sichtbare Neuerung)
      { version: '0.64.0', zeit: '08.12.26, 22:05', punkte: ['Neu: im Profil anderer Spieler ihr Vogelbuch ansehen'] }, // Vorschlag Claude (Hotfix 0.63.1 ohne Eintrag)
      { version: '0.63.0', zeit: '08.12.26, 21:25', punkte: ['19 neue Vogelarten, 6 davon nur im Weihnachts-Event', 'Neu: das Vogelkunde-Buch – tippe auf den Erfolg „Entdeckte Vogelarten“'] }, // Vorschlag Claude
      { version: '0.62.0', zeit: '08.12.26, 16:49', punkte: ['2 neue Charaktere: Aaron und Mirjam', 'Geschwister-Bonus für Mose, Aaron und Mirjam'] }, // Vorschlag Claude
      { version: '0.61.0', zeit: '08.12.26, 13:52', punkte: ['Neu im Shop: die Diamanttruhe', 'Kein Hinweis mehr beim Laden des Spielstands aus dem Konto'] }, // Vorschlag Claude
      { version: '0.60.0', zeit: '08.12.26, 10:59', punkte: ['Neu: Ladebildschirm mit Tipps zum Spiel', '„+1“ gedrückt halten kauft immer schneller weiter', 'Schnellerer Start, schont den Akku', 'Musik läuft nach einem Anruf weiter'] }, // Vorschlag Claude
      { version: '0.59.0', zeit: '08.12.26, 07:14', punkte: ['Neu: Musik und Sounds (in den Einstellungen einschalten)', 'Epische und legendäre Karten: Antippen zeigt nur noch das reine Bild'] }, // Vorschlag Claude
      { version: '0.58.2', zeit: '07.12.26, 21:34', punkte: ['Epische und legendäre Karten: Karte antippen zeigt das ganze Bild', 'Truhen & Co. sind jetzt fair: eine Sicherung zurückholen ändert das Ergebnis nicht mehr'] }, // Vorschlag Claude
      { version: '0.58.1', zeit: '07.12.26, 21:08', punkte: ['Shop: Karten-Abzeichen rutschen beim Scrollen nicht mehr über die Überschrift'] }, // Vorschlag Claude
      { version: '0.58.0', zeit: '07.12.26, 15:25', punkte: ['Neu: „Ein echter Churchie“ – 7 Tage in Folge vorbeikommen, am 7. Tag wartet ein großer Bonus'] }, // Vorschlag Claude
      { version: '0.57.0', zeit: '07.12.26, 14:36', punkte: ['4 neue Charaktere: Kain, Abel, Isaak und Jakob', 'Familien-Bonus für Abraham, Isaak und Jakob', 'Karten leveln kostet jetzt etwas Segen', 'Kollekten-Korb gibt mehr Segen'] }, // Vorschlag Claude
      { version: '0.56.0', zeit: '07.12.26, 11:49', punkte: ['Alte Spielstände selbst zurückholen (Konto → Sicherungen)', 'Bibel-Karren: Antippen der Quest zeigt dir den Karren', 'Pass-Belohnungen nach Ende noch 3 Tage abholbar', 'Mehr Sicherheit für Ranglisten'] }, // Vorschlag Claude
      { version: '0.55.0', zeit: '07.12.26, 10:08', punkte: ['Zachäus ist jetzt Treuer Diener der Krabbelgruppe', 'Nie mehr zweimal dieselbe Quest gleichzeitig', 'Höchstens 2 Prüfungen pro Durchlauf'] }, // Vorschlag Claude
      { version: '0.54.0', zeit: '06.12.26, 20:19', punkte: ['5 neue Vogelarten: Papageien und bunte Vögel', 'Spielstand wird besser gesichert', 'Mehr Stabilität und Sicherheit'] }, // Vorschlag Claude
      { version: '0.53.1', zeit: '06.12.26, 19:26', punkte: ['Goldtruhe: bessere Chancen auf seltene Karten'] }, // Vorschlag Claude
      { version: '0.53.0', zeit: '06.12.26, 19:17', punkte: ['Jesus ist gekommen: neue Seltenheit Legendär', 'Goldtruhe mit legendären Karten'] }, // Vorschlag Claude, Wortlaut nach Lukas
      { version: '0.52.4', zeit: '06.12.26, 17:23', punkte: ['67'] }, // Wortlaut wie 0.46.0 (Lukas: nur „67“); Abzeichen auf der Profil-Karte
      { version: '0.52.3', zeit: '06.12.26, 17:09', punkte: ['Das Spiel erkennt beim Start, wenn auf dem Gerät noch ein besserer Spielstand liegt'] }, // Vorschlag Claude
      { version: '0.52.2', zeit: '06.12.26, 17:04', punkte: ['Hilfe beim Wiederherstellen von Spielständen'] }, // Vorschlag Claude (Rettungsseite rettung/)
      { version: '0.52.1', zeit: '06.12.26, 16:52', punkte: ['Konto: Dein Spielstand ist beim Einloggen auf einem fremden Handy jetzt geschützt'] }, // Vorschlag Claude (Hotfix, Meldung Till67)
      { version: '0.52.0', zeit: '06.12.26, 16:19', punkte: ['Rave Night: Die Party-Deko steht nicht mehr hinter den Gebäuden'] }, // Vorschlag Claude
      { version: '0.51.0', zeit: '06.12.26, 16:11', punkte: ['Rave Night: neue Party-Gebäude, mehr Licht und Bewegung', 'Countdown bis zum Ende der Rave Night'] }, // Vorschlag Claude
      { version: '0.50.0', zeit: '06.12.26, 15:57', punkte: ['Neues Kurz-Event: Rave Night – 48 Stunden Party in der Kirche, ab heute 18:00 Uhr'] }, // Vorschlag Claude
      { version: '0.49.0', zeit: '06.12.26, 15:39', punkte: ['Neuer Durchlauf: Deine Sortierung bleibt gespeichert'] }, // Vorschlag Claude
      { version: '0.48.0', zeit: '06.12.26, 15:34', punkte: ['Der Pass öffnet bei deinem aktuellen Stand', 'Neuer Durchlauf: Ministries mit Haken wählen, Listen nach Level oder Seltenheit sortieren', 'AUTO wird nicht mehr teurer, wenn du weitere Ministries baust'] }, // Vorschlag Claude
      { version: '0.47.0', zeit: '06.12.26, 07:43', punkte: ['Vorbereitung für künftige Events'] }, // Vorschlag Claude (Tester-Konto ist für Spieler unsichtbar)
      { version: '0.46.0', zeit: '05.12.26, 23:06', punkte: ['67'] }, // Wortlaut Lukas (05.12.2026): nur „67“, Funktion bleibt geheim
      { version: '0.45.0', zeit: '05.12.26, 22:10', punkte: ['Beim neuen Durchlauf siehst du, was jeder Charakter bringt'] }, // Vorschlag Claude
      { version: '0.44.0', zeit: '05.12.26, 13:06', punkte: ['Der Männerchor heißt jetzt Kirchencafé – dein Level bleibt', 'Neue Namen für einige Gaben', 'Die Trade-Sprechblase zeigt jetzt auf die Figur'] }, // Vorschlag Claude
      { version: '0.43.0', punkte: ['Gaben mit Namen auf den Ministry-Karten', 'Jedes Level-up sichtbar', 'Den aktuellen Ertrag von jedem Ministry im aktuellen Durchlauf siehst du weiterhin mit einem Tipp auf deine Spenden auf der Karte.'] }, // Vorschlag Claude, letzter Punkt Wortlaut Lukas
      { version: '0.42.0', punkte: ['Fenster nach unten wegziehen', 'Trades übersichtlicher', 'Fehler aus euren Meldungen behoben'] }, // Vorschlag Claude
      { version: '0.38.0', punkte: ['5 Charaktere pro Durchlauf wählen', 'Prestige-Bonus über Stufe 10', 'MAX zeigt den Preis', 'Album zuklappen und filtern'] }, // Vorschlag Claude
      { version: '0.37.0', punkte: ['Neues Sammelalbum mit Fortschritt, Seltenheits-Gruppen und fehlenden Karten'] }, // Vorschlag Claude
      { version: '0.36.0', punkte: ['Aufräum-Update: stabiler, sparsamer, sicherer'] }, // Vorschlag Claude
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
};
