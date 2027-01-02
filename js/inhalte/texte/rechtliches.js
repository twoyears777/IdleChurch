// INHALT: Texte der Seite „Rechtliches“ (rechtliches/index.html) – Impressum, Datenschutz, Nutzungsbedingungen (AGB).
// Ab 0.85.0 (Wunsch Lukas 10.12.2026: „alle drei, du machst Vorschlag, aber gewissenhaft“).
// Quelle: Vorschlag Claude anhand des Codes (welche Daten wohin gehen, Stand 0.84.0). KEINE Rechtsberatung –
// vor dem Release von Lukas prüfen (lassen).
// Impressum (Wunsch Lukas 10.12.2026): kein eigenes, sondern Verweis + Link auf das Impressum von manna-games.de
// (das Spiel war damals nur eine GitHub-Seite). Adresse IMPRESSUM_URL von Lukas.
// ab 1.26.2 (Text Vorschlag Claude, Okay Lukas 27.12.2026): Hosting bei Cloudflare (idlechurch.de) und Abschnitt „Live-Matches mit Freunden“ (DESERT, server/match).
// Nicht Teil von TEXTE (js/inhalte/texte.js): nur die Seite rechtliches/ lädt diese Datei.
// Aufbau: abschnitte[] = { id (Sprungmarke), titel, bloecke[] }; ein Block ist { h } (Zwischenüberschrift),
// { p } (Absatz), { liste: [...] } (Aufzählung) oder { link: { text, url } } (Link, öffnet in neuem Fenster).
// Nur Text, kein HTML (wird beim Anzeigen maskiert).

const IMPRESSUM_URL = 'https://www.manna-games.de/rechtliches.html'; // Adresse von Lukas (10.12.2026)
const IMPRESSUM_LINK = { link: { text: 'Impressum von Manna Games (manna-games.de)', url: IMPRESSUM_URL } };

export const TEXTE_RECHTLICHES = {
  seitenTitel: 'Idle Church – Rechtliches',
  titel: 'Rechtliches',
  stand: 'Stand: 02.01.2027', // beim Release auf das Live-Datum setzen
  zurueck: 'Zurück zum Spiel',
  inhalt: 'Inhalt',
  nachOben: 'Nach oben',

  abschnitte: [
    {
      id: 'impressum',
      titel: 'Impressum',
      bloecke: [
        { p: 'Idle Church ist ein Spiel von Manna Games und läuft unter idlechurch.de. Anbieter, Kontakt und alle Angaben nach § 5 Digitale-Dienste-Gesetz (DDG) und § 18 Abs. 2 Medienstaatsvertrag (MStV) findest du im Impressum von Manna Games. Es gilt auch für dieses Spiel.' },
        IMPRESSUM_LINK,
        { h: 'Hinweis' },
        { p: 'Idle Church ist ein privat entwickeltes, kostenloses Spiel. Es gibt keine Werbung und keine Käufe mit echtem Geld.' },
        { p: 'Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.' },
      ],
    },

    {
      id: 'datenschutz',
      titel: 'Datenschutzerklärung',
      bloecke: [
        { h: '1. Kurz gesagt' },
        { liste: [
          'Du kannst Idle Church ohne Konto spielen. Dann bleibt dein Spielstand nur auf deinem Gerät.',
          'Es gibt keine Werbung, keine Cookies, keine Käufe und keine Tracking- oder Analyse-Dienste von Drittanbietern.',
          'Ein Konto ist freiwillig. Du brauchst es, um deinen Spielstand zu sichern und auf mehreren Geräten zu spielen, für Ranglisten und Events, den Koop-Modus, Feedback, Nachrichten und die sprechenden Charaktere.', // 0.85.1: Formulierung Lukas (ohne „keine E-Mail-Adresse“); 1.0.0: + Koop-Modus
          'Deine Daten verkaufen wir nicht und geben sie nicht weiter – außer an die unten genannten Dienstleister, die das Spiel technisch möglich machen.',
        ] },

        { h: '2. Verantwortlicher' },
        { p: 'Verantwortlich für die Datenverarbeitung ist der im Impressum von Manna Games genannte Anbieter. Dort stehen auch Anschrift und E-Mail-Adresse.' },
        IMPRESSUM_LINK,
        { p: 'Einen Datenschutzbeauftragten gibt es nicht, da dafür keine Pflicht besteht. Bei Fragen zum Datenschutz schreib uns einfach eine E-Mail an die Adresse im Impressum.' },

        { h: '3. Aufruf des Spiels (Hosting bei Cloudflare und GitHub Pages)' },
        { p: 'Das Spiel unter idlechurch.de wird über Cloudflare ausgeliefert, einen Dienst der Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA. Unter der alten Adresse twoyears777.github.io läuft es über GitHub Pages, einen Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Aufruf des Spiels und wenn das Spiel nach Updates oder der aktuellen Uhrzeit fragt, verarbeitet der jeweilige Anbieter technisch notwendige Daten, insbesondere deine IP-Adresse, Datum und Uhrzeit, die angefragte Datei und die Browser-Kennung (Server-Protokolle). Klappt eine Verbindung zu Cloudflare nicht, kann dein Browser den Fehler an Cloudflare melden.' },
        { p: 'Zweck ist die sichere und zuverlässige Auslieferung des Spiels. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem funktionierenden Angebot). Die Daten können in die USA übermittelt werden. Cloudflare und GitHub sind nach dem EU-US Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission besteht (Art. 45 DSGVO). Auf die Speicherung der Server-Protokolle durch Cloudflare und GitHub haben wir keinen Einfluss; Einzelheiten stehen in deren Datenschutzerklärungen.' },

        { h: '4. Speicherung auf deinem Gerät' },
        { p: 'Das Spiel speichert im Speicher deines Browsers (localStorage) und im Offline-Speicher der App: deinen Spielstand, eine Sicherungskopie davon, deine Einstellungen (z. B. Musik, Sounds) und, wenn du eingeloggt bist, deinen Benutzernamen und einen Sitzungsschlüssel. Für Live-Matches kommen dein Name im Match, deine Figur, deine Spielzahlen und ein zufälliger Schlüssel für deinen Platz im Raum dazu. Außerdem werden die Dateien des Spiels gespeichert, damit es auch offline startet. Cookies werden nicht verwendet.' },
        { p: 'Diese Speicherung ist unbedingt erforderlich, damit das Spiel so funktioniert, wie du es nutzen willst (§ 25 Abs. 2 Nr. 2 TDDDG). Die Daten bleiben auf deinem Gerät, bis du sie löschst – z. B. indem du die Websitedaten im Browser löschst oder die App vom Homebildschirm entfernst. Ohne Konto ist dein Spielstand dann verloren. Was davon an den Server geht, steht in den folgenden Abschnitten.' },

        { h: '5. Server für Konto und Spielfunktionen (Supabase)' },
        { p: 'Für Konto, Spielstand in der Wolke, Ranglisten, Events, Feedback und Nachrichten nutzen wir Supabase, einen Dienst der Supabase, Inc., 970 Toa Payoh North #07-04, Singapur 318992. Die Daten werden auf Servern in Frankfurt am Main (EU) gespeichert. Supabase verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO). Bei jeder Verbindung verarbeitet Supabase technisch auch deine IP-Adresse in Server-Protokollen. Soweit Supabase oder seine Unterauftragnehmer Daten außerhalb der EU verarbeiten, geschieht das auf Grundlage der Standardvertragsklauseln der EU-Kommission (Art. 46 DSGVO).' },

        { h: '6. Konto (freiwillig)' },
        { p: 'Wenn du ein Konto anlegst, speichern wir: deinen Benutzernamen, dein Passwort (nur als verschlüsselter Prüfwert – wir können dein Passwort nicht lesen), Sitzungsschlüssel für das Einloggen, deinen Spielstand, automatische Sicherungen deines Spielstands und die Zeitpunkte von Anmeldung und Speichern.' },
        { p: 'Zweck: deinen Spielstand sichern, ihn auf andere Geräte mitnehmen, frühere Spielstände zurückholen und dich an Rangliste und Events teilnehmen lassen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Bereitstellung des Spiels, das du nutzen willst).' },
        { p: 'Außerdem speichern wir für deine letzten 30 Spielsitzungen, wann sie begonnen und geendet haben und auf welchem deiner eingeloggten Geräte du gespielt hast (nur als laufende Nummer, ohne Gerätedaten). Eine neue Sitzung beginnt, wenn du mindestens 15 Minuten nicht gespielt hast. Zweck: Hilfe bei Problemen mit deinem Konto oder Spielstand und das Erkennen von Missbrauch. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Ältere Sitzungen werden automatisch gelöscht, alle spätestens mit deinem Konto.' }, // ab 1.9.0, Vorschlag Claude (supabase-1.9.0-spielsitzungen.sql)
        { p: 'Automatische Sicherungen werden nach höchstens 30 Tagen gelöscht. Dein Konto mit Spielstand bleibt gespeichert, bis du die Löschung verlangst. Schreib dafür eine E-Mail mit deinem Benutzernamen; wir löschen dann dein Konto und alle zugehörigen Daten (Spielstand, Sicherungen, Ranglisten-Einträge, Feedback, Nachrichten).' },

        { h: '7. Was andere Spieler sehen' },
        { p: 'In den Ranglisten und auf deiner Profilkarte sehen andere Spieler deinen Benutzernamen und Angaben zu deinem Spielfortschritt (z. B. Prestige, Karten, Punkte in Events, deinen Lieblingsvogel). Bitte wähle deshalb keinen echten Namen als Benutzernamen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO – die Rangliste ist Teil des Spiels für eingeloggte Spieler.' },

        { h: '8. Feedback' },
        { p: 'Über den Feedback-Knopf (nur eingeloggt) kannst du uns Fehler und Wünsche schicken. Gespeichert werden: die Art (Fehler oder Wunsch), dein Text, die Spielversion, der Zeitpunkt und dein Konto. Bei Fehlermeldungen zusätzlich technische Angaben zu deinem Gerät: Browser-Kennung (enthält Gerätetyp, Betriebssystem und Browser), Bildschirm- und Fenstergröße, Pixeldichte, ob du das Spiel als App oder im Browser nutzt, und die Spracheinstellung. Ein Name oder eine Geräte-ID ist nicht dabei.' },
        // ab 1.45.0 (Text Vorschlag Claude, Okay Lukas offen): gehört zu „Hiram“, werkzeuge/sql/supabase-1.45.0-hiram.sql
        { p: 'Fehlermeldungen wertet automatisch eine KI aus, damit wir Fehler schneller beheben können: Claude von Anthropic (Anthropic Ireland, Limited, Dublin). Dafür bekommt sie deinen Text, die Spielversion, den Zeitpunkt und die technischen Angaben zu deinem Gerät, aber nicht deinen Benutzernamen und nicht deinen Spielstand. Die Daten können dabei auch in den USA verarbeitet werden. Die Antwort auf deine Fehlermeldung kann ebenfalls von der KI geschrieben sein.' },
        { p: 'Zweck ist, Fehler zu finden und das Spiel zu verbessern. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Bitte schreib keine persönlichen Daten in dein Feedback. Wir löschen Feedback, sobald wir es nicht mehr brauchen, spätestens mit deinem Konto.' },

        { p: 'Über den Knopf „Minispiel-Idee“ (nur eingeloggt) kannst du uns eine Idee für ein Minispiel schicken. Gespeichert werden: dein Text, ob dein Benutzername im Minispiel stehen darf, die Spielversion, der Zeitpunkt und dein Konto, damit wir dir die versprochenen Segen schicken können. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Deinen Benutzernamen zeigen wir im Minispiel nur, wenn du zugestimmt hast (Art. 6 Abs. 1 lit. a DSGVO); das kannst du jederzeit per E-Mail widerrufen. Wir löschen Ideen, sobald wir sie nicht mehr brauchen, spätestens mit deinem Konto.' },

        { h: '9. Nachrichten im Spiel' },
        { p: 'Wir können eingeloggten Spielern Nachrichten (z. B. eine Antwort auf dein Feedback oder ein Geschenk) ins Spiel schicken. Dafür wird gespeichert, an welches Konto die Nachricht geht, ob du sie gesehen oder eingelöst hast und, falls die Nachricht eine Ja/Nein-Frage enthält, deine Antwort. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.' },

        { h: '10. Koop-Modus und Koop-Chat' },
        { p: 'Im Koop-Modus (nur eingeloggt) spielst du eine gemeinsame Partie mit einem anderen Spieler, den du über seinen Benutzernamen einlädst. Gespeichert werden die Partie (beide Konten, Einladung, Stand und Fortschritt der Partie, Zeitpunkte) und die Koop-Rangliste. Dein Mitspieler sieht deinen Benutzernamen und deine Beiträge in der Partie. Damit beide Handys sofort den neuen Stand sehen, schickt unser Server bei Supabase kurze Signale ohne persönliche Angaben (Echtzeit-Verbindung).' },
        { p: 'Im Koop-Chat kannst du deinem Mitspieler kurze Nachrichten (höchstens 120 Zeichen) schreiben. Gespeichert werden der Text, wer von beiden ihn geschrieben hat und der Zeitpunkt – nur die letzten 30 Nachrichten einer Partie. Sobald die Partie endet oder abgebrochen wird, werden alle Nachrichten dieser Partie automatisch gelöscht. Bitte schreib keine persönlichen Daten (z. B. Telefonnummer, Adresse) in den Chat.' },
        { p: 'Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Funktion des Spiels, die du nutzen willst). Partien und Koop-Ranglisten-Einträge werden spätestens mit deinem Konto gelöscht.' }, // ab 1.0.0 (Wunsch Lukas), Vorschlag Claude nach supabase-0.91.0-koop-live.sql

        { h: '11. Live-Matches mit Freunden' }, // ab 1.26.2, geprüft an server/match/worker.mjs und js/logik/matchraum.js (merken, Wecker): ändert sich dort etwas, hier mitziehen
        { p: 'Bei Live-Matches spielst du in Echtzeit mit bis zu drei anderen in einem Raum, den ihr über einen Code oder Link betretet. Ein Konto brauchst du dafür nicht. Der Spielserver läuft bei Cloudflare (Anschrift in Abschnitt 3). Cloudflare verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO).' },
        { p: 'An den Server gehen: dein Name im Match (höchstens 10 Zeichen, mit Konto ist dein Benutzername voreingestellt), deine Figur, ein zufälliger Schlüssel für deinen Platz im Raum, deine Eingaben während der Runde und wie schnell deine Verbindung ist. Cloudflare verarbeitet dabei technisch auch deine IP-Adresse; wir selbst zeichnen sie nicht auf. Deine Mitspieler sehen deinen Namen, deine Figur, wie du spielst, wie schnell deine Verbindung ist und ob du gerade da bist. Bitte nimm keinen echten Namen. Jeder mit dem Code oder Link kann in den Raum, solange ein Platz frei ist.' },
        { p: 'Der Spielserver speichert nur die Plätze im Raum (Name, Figur, Schlüssel) und das letzte Ergebnis. Beides wird automatisch gelöscht, spätestens etwa 30 Minuten nachdem der Letzte den Raum verlassen hat. In technischen Sicherungen von Cloudflare können diese Daten noch bis zu 30 Tage liegen. Deine Eingaben werden nicht gespeichert.' },
        { p: 'Der Raum entsteht in der Regel in der Nähe der Person, die ihn anlegt. Daten können trotzdem in die USA übermittelt werden; dafür gilt dasselbe wie in Abschnitt 3. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Funktion des Spiels, die du nutzen willst).' },
        // ab 1.28.0 (Text Vorschlag Claude, so kurz wie möglich: Wunsch Lukas 28.12.2026; Okay Lukas 28.12.2026), ab 1.29.0 genauer (Okay Lukas 28.12.2026: „Das vorher ist super“). Gehört zum Schalter „matchdaten“, werkzeuge/sql/supabase-1.28.0-match-daten.sql: Ist er dauerhaft aus und alles gelöscht, kommt der Absatz weg
        { p: 'Testphase DESERT: Zu jedem Match (auch gegen Bots) speichern wir bei Supabase, wer mitgespielt hat (Konto und Name im Match), Figur, Ergebnis, Raum, Spielversion, Zeitpunkt und Dauer, um das Spiel weiterzuentwickeln (Art. 6 Abs. 1 lit. f DSGVO). Das gilt auch, wenn „Nutzungsdaten teilen“ aus ist. Gelöscht wird nach 90 Tagen und mit deinem Konto.' },

        { h: '12. Anonyme Nutzungsdaten' },
        { p: 'Damit wir das Spiel besser ausbalancieren können, sammelt das Spiel – solange der Schalter „Nutzungsdaten teilen“ in den Einstellungen an ist – anonyme Summen: z. B. wie viel Spenden, Segen und Karten wofür eingenommen und ausgegeben wurden, wann zum ersten Mal etwas gebaut wurde, wie lange eine Spielsitzung dauert, eine grobe Prestige-Stufe und wie oft das Spiel geteilt wurde. Diese Daten werden kurz auf deinem Gerät zwischengespeichert und etwa alle 15 Minuten gesendet. Sie enthalten keinen Benutzernamen, keine Konto-ID und keine Geräte-ID; wir können sie keiner Person zuordnen.' },
        { p: 'Ist der Schalter an, meldet das Spiel außerdem technische Fehler und Abstürze: Art und Text des Fehlers, Spielversion, die zuletzt genutzten Spielbereiche sowie Bildschirmgröße, Sprache und Browser-Kennung. Auch diese Meldungen enthalten keinen Benutzernamen, keine Konto-ID und keine Geräte-ID und werden nach 30 Tagen gelöscht.' }, // ab 1.17.0 (Absturz-Melder, Okay Lukas 21.12.2026)
        { p: 'Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem fairen, gut ausbalancierten Spiel). Du kannst die Übermittlung jederzeit mit dem Schalter „Nutzungsdaten teilen“ ausschalten; dann wird nichts mehr gesammelt und der Zwischenspeicher gelöscht.' },

        { h: '13. Spiel teilen und Freunde einladen' }, // ab 1.19.0 (Freunde einladen, Okay Lukas 21.12.2026)
        { p: 'Wenn du „Spiel teilen“ antippst, öffnet sich das Teilen-Menü deines Geräts oder der Link wird kopiert. Was du teilst und mit wem, bekommen wir nicht mit. Ist „Nutzungsdaten teilen“ an, zählt der Server nur, wie oft pro Tag geteilt wurde.' },
        { p: 'Freunde einladen: Trägst du beim Konto-Erstellen ein, wer dich eingeladen hat, speichern wir die Verbindung zwischen deinem Konto und dem Konto dieser Person. Die Person sieht deinen Benutzernamen und wie viele deiner ersten 10 Prestiges du erreicht hast. Das Feld ist freiwillig.' }, // ab 1.19.0 (Okay Lukas 21.12.2026)

        { h: '14. Deine Rechte' },
        { p: 'Du hast das Recht auf Auskunft über deine gespeicherten Daten (Art. 15 DSGVO), auf Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20). Soweit wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO verarbeiten, kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO). Schreib dafür einfach eine E-Mail.' },
        { p: 'Du hast außerdem das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO), zum Beispiel bei der Behörde deines Wohnorts.' },

        { h: '15. Kinder und Jugendliche' },
        { p: 'Du kannst Idle Church ohne Konto spielen. Wenn du jünger als 16 Jahre bist, frag bitte deine Eltern, bevor du ein Konto anlegst.' },

        { h: '16. Änderungen' },
        { p: 'Wenn neue Funktionen dazukommen, passen wir diese Datenschutzerklärung an. Es gilt die Fassung, die hier steht.' },
      ],
    },

    {
      id: 'agb',
      titel: 'Nutzungsbedingungen (AGB)',
      bloecke: [
        { h: '1. Geltungsbereich' },
        { p: 'Diese Bedingungen gelten für die Nutzung des Spiels Idle Church (im Browser und als App auf dem Homebildschirm). Anbieter ist der im Impressum von Manna Games genannte Anbieter (Link oben unter „Impressum“). Mit der Nutzung des Spiels, spätestens mit dem Anlegen eines Kontos, erklärst du dich mit diesen Bedingungen einverstanden.' },

        { h: '2. Das Spiel' },
        { p: 'Idle Church ist kostenlos. Es gibt keine Käufe mit echtem Geld. Das Spiel wird laufend weiterentwickelt: Inhalte, Spielwerte und Funktionen können sich ändern, Events sind zeitlich begrenzt. Ein Anspruch auf bestimmte Inhalte oder auf ständige Erreichbarkeit besteht nicht.' },

        { h: '3. Konto' },
        { liste: [
          'Ein Konto ist freiwillig. Halte dein Passwort geheim; du bist für alles verantwortlich, was über dein Konto passiert.',
          'Da keine E-Mail-Adresse hinterlegt wird, kann ein vergessenes Passwort nicht automatisch zurückgesetzt werden.',
          'Wenn du jünger als 16 Jahre bist, frag bitte deine Eltern, bevor du ein Konto anlegst.',
        ] },

        { h: '4. Fair bleiben' },
        { p: 'Bitte halte dich an Folgendes:' },
        { liste: [
          'Keine Benutzernamen oder Texte, die beleidigend, diskriminierend, sexuell, gewaltverherrlichend oder extremistisch sind, andere Personen nachahmen oder Werbung enthalten.',
          'Keine Manipulation von Spielständen, keine Bots oder Hilfsprogramme, kein gezieltes Ausnutzen von Fehlern. Fehler meldest du bitte über den Feedback-Knopf.',
          'Keine Angriffe auf das Spiel oder seine Server und keine Versuche, auf fremde Konten zuzugreifen.',
        ] },
        { p: 'Bei Verstößen können wir je nach Schwere den Benutzernamen ändern, einen Eintrag aus der Rangliste entfernen, Spielstände korrigieren oder das Konto sperren bzw. löschen.' },

        { h: '5. Spielinhalte' },
        { p: 'Spenden, Segen, Karten, Truhen und alle anderen Inhalte im Spiel sind rein virtuell. Sie haben keinen Geldwert, können nicht in echtes Geld getauscht werden und dürfen nicht gegen Geld verkauft werden. Wir bemühen uns, Spielstände zu sichern; ein Anspruch auf Wiederherstellung verlorener Spielstände oder Inhalte besteht aber nicht.' },

        { h: '6. Feedback und Ideen' },
        { p: 'Wenn du uns Ideen oder Wünsche schickst, dürfen wir sie frei für das Spiel verwenden, ohne dass dafür eine Vergütung anfällt. Ausnahme: Schickst du uns über „Dein eigenes Mini-Spiel“ eine Idee für ein Minispiel und wir bringen sie ins Spiel, bekommst du einmal 500 Segen. Ob wir eine Idee übernehmen, entscheiden wir; kommt dieselbe Idee mehrmals, zählt die erste. Segen sind rein virtuell (siehe 5.).' },

        { h: '7. Rechte am Spiel' },
        { p: 'Grafiken, Texte, Musik und Programmcode des Spiels sind urheberrechtlich geschützt. Du darfst das Spiel für dich privat nutzen; eine Vervielfältigung oder Weiterverbreitung ist ohne Erlaubnis nicht gestattet. Den Link zum Spiel darfst du natürlich gern teilen.' },

        { h: '8. Haftung' },
        { p: 'Da das Spiel kostenlos ist, haften wir nur für Vorsatz und grobe Fahrlässigkeit. Unbeschränkt haften wir bei Verletzung von Leben, Körper oder Gesundheit und nach dem Produkthaftungsgesetz.' },

        { h: '9. Ende der Nutzung' },
        { p: 'Du kannst jederzeit aufhören zu spielen und die Löschung deines Kontos verlangen (E-Mail genügt). Wir können das Spiel oder einzelne Funktionen einstellen; das kündigen wir, wenn möglich, vorher im Spiel an.' },

        { h: '10. Änderungen dieser Bedingungen' },
        { p: 'Wir können diese Bedingungen ändern, wenn neue Funktionen dazukommen oder sich die Rechtslage ändert. Wesentliche Änderungen kündigen wir vorher im Spiel an. Bist du nicht einverstanden, kannst du die Löschung deines Kontos verlangen.' },

        { h: '12. Recht' },
        { p: 'Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften des Landes, in dem du lebst, bleiben davon unberührt. Sollte eine Bestimmung unwirksam sein, bleiben die übrigen wirksam.' },
      ],
    },
  ],
};
