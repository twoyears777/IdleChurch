# Idle Church – Nächstes Update: 0.55.0

Live: 0.54.0 (06.12.2026, 20:19, `main` 2c4065c, `0.54.0-3`; 5 neue Vogelarten, Stabilitäts-/Sicherheitsupdate mit Tagessicherungen; kein Neuigkeiten-Fenster). Davor 0.53.1 (19:26, Goldtruhen-Chancen) und Server-Hotfix 0.53.2 (Event-Rangliste-Grenze). Release-Plan `1mi-AToTNxNbISVFeGe-4EfzcFiMqh-sFYFwo2iy3LcU`. Release-Plan 0.55.0: `1UXvA1y2ziSG5JNhdbSJNdsXAIJM1fYj7GS8uxas1JZI` (angelegt 07.12.2026).
Release-Plan-Docs: 0.51.0 `1QMFZeau6giFxluFvjplAXtYJopbEphhqUNFwCdvvRAU`, 0.52.0 `1P0_SsZ7huUP-ulFUAR3v16c2KpyxHB_dMIbZp32XsI8`, 0.53.0 `1CUgyBT5IAFQIOXnHdqJsg9ii7jP4D1CdCzp_AEvKYss` (live), 0.54.0 `1mi-AToTNxNbISVFeGe-4EfzcFiMqh-sFYFwo2iy3LcU`, 0.55.0 `1UXvA1y2ziSG5JNhdbSJNdsXAIJM1fYj7GS8uxas1JZI`. Design-Leitlinien (Google Doc, vor Design-Arbeit lesen): `1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU`.

Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“, „Anweisungen“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`). Balancing: Sheet „Idle Church – Balancing“, Skill `werte-checken`. Feedback der Spieler: Skill `feedback-checken`.

Erledigte Versionen stehen in `docs/ARCHIV.md`. Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.55.0
- ✅ **Zachäus wird „Treuer Diener“** (Wunsch Lukas, 07.12.2026, gebaut 0.55.0-1): Mitarbeiter der Krabbelgruppe (Spenden + Tempo nach Mitarbeiter-Leveln) statt Gast mit ×1,3 („Stammgast“, bleibt nur Lazarus). Steht in der Welt jetzt als Mitarbeiter am Gebäude. Balancing-Zeile offen. Noch ohne eigenen „Treuer Diener“: Jungschar (gar kein Charakter), Kirchencafé, Pfadfinder, Blasorchester (dort nur Tempo-Charaktere).
- **Aus dem Stabilitäts-Update 0.54.0 → nächstes Update 0.56.0** (Lukas, 07.12.2026: Go für alle, aber erst nach ausführlichem Balancing in 0.55.0; Plan Claude): (1) Event-Rangliste: Server erlaubt nur seit Event-Start realistisch erreichbare Sterne + Grenze pro Meldung (bisher erste Meldung bis 10^(9+0,5·h)); (2) `nutzung_melden`/`prestige_zeit_melden`: Grenze je Gerät pro Stunde, unsinnige Werte (bis 1e300) ablehnen; (4) Prestige-Zeit-Meldung: Geräte-Kennung + Spitzname nicht mehr mitschicken, nur die Zeit (Variante A, Lukas); (5) Welt-Animationen unter offenen Fenstern anhalten (sichtbar → Screenshots); (6) ✅ gebaut 0.55.0-2: Offline-Anteil erst ab 10 s Lücke; (7) Server-Sicherungen in den Einstellungen selbst zurückholen (Liste Datum/Prestige, Sicherheitsabfrage; neue Texte).
- **Gebaut (Zweig `v0.55.0`, 07.12.2026, Balancing-Chat, Go Lukas):** (1) 3. Prüfung ab Prestige 25 gestrichen (höchstens 2); (2) Quests: nie zweimal dieselbe Quest gleichzeitig und nicht sofort dieselbe nochmal – Hauptspiel und Event (Rave Night konnte doppelt ziehen); (3) Karren/Schlitten: Zeitstempel in der Zukunft hält ihn nicht mehr fest. Tests `tests/quests-nie-doppelt.test.mjs`.
- **Feedback #12 – Karren nicht gefunden** (geprüft 07.12.2026, kein Fehler in der Logik): Der Karren stand da, aber außerhalb des sichtbaren Bereichs (seit dem Marktplatz 0.53.0 zeigt die Startansicht kein Ministry-Stück des Wegs außer der Bibelstunde). Offen, Lukas entscheidet (Vorschläge Claude): Antippen der Karren-Quest scrollt zum Karren / Karren erscheint im sichtbaren Bereich / Pfeil am Bildrand.
- **Offen aus der Balancing-Prüfung 07.12.2026 (Vorschläge Claude, ohne Go):** einzelne Prüfungs-Mali durchrechnen; Karren-Quest Ziel 2 → 1; Pass läuft je Spieler ab 15.12. ohne Nachfolger aus; „bessere Karten machen langsamer“ (Silbertruhen-Käufer in der Simulation) untersuchen.

## Wünsche für 0.55.0 (aus älteren Versionen verschoben)
- **Weihnachts-Balancing mit Quests prüfen** (Balancing-Chat, aus 0.51.0): Event-Sim mit `MIT=1` – Weihnachten P7 schon Tag 11 statt 18.
- **Rave Night beobachten** (aus 0.50.0, Vorschlag Claude): Rangliste/Belohnungen nach 08.12. 18:00 prüfen, Balancing-Zeilen 0.50.0 offen; Canva-Hilfsdesign `DAHc9vSAUZY` (Seiten 1–5 Füllmaterial) kann Lukas löschen.
- **Charakter-Auswahl prüfen** (Balancing-Chat, `docs/BALANCING-PRUEFEN.md`, Status offen): Sim 0.38.0 – Viel-Spieler 41 → 53 Tage für 40 Prestiges, Wenig-Spieler 104 → 135, Davids Segen 11 → 1,2 pro Tag. Evtl. mehr Plätze (7 ergab 63 Tage, Streuung groß) oder Ausgleich; ebenso Prestige-Bonus (+0,2 %/Stufe) bewerten.
- **Push bei neuem Feedback (ntfy)** (Lukas, 02.12.2026; verschoben, Sheet-Status „Verschoben“): Auslöser auf dem Server ist gebaut; es fehlt ein ntfy-Zugangs-Token im Supabase Vault (`idlechurch_ntfy_token`), danach Test-Meldung.
- **Designupdate Teil 2** (Lukas, 01.12.2026; braucht Plan + Go): Szenen an allen Ministries (Extra ab Lv. 10), Figuren reagieren aufs Antippen, seltene Momente, Tageslicht passend zur Uhrzeit. Canva immer mit Stilvorlage.
- **Neue Prüfung „Tempo hält kürzer“ prüfen** (Balancing-Chat, aus 0.40.0, `docs/BALANCING-PRUEFEN.md` offen): ×0,5 Tempo-Dauer, Ausgleich Blasorchester, nicht simuliert.
- **Echter Test auf altem Gerät** (aus 0.40.3): iPhone mit iOS 15.x bzw. altes Android (Chrome 88–104) – Karten-Rahmen, Fenster, Hinweis-Punkte ansehen; Fallbacks bisher nur im Browser simuliert (Vorschlag Claude).
- **Prestige-Tempo nachprüfen** (Balancing-Chat): ab ca. 09.12.2026 mit „Werte live checken“ + `npm run sim:prestige`, jetzt mit Prüfungen/Gaben aus 0.35.0 und Charakter-Auswahl aus 0.38.0.
- **Baukosten glätten** (aus Zweig v0.35.0 gerettet, nie auf main gelandet; Frage Lukas 02.12.2026 „Sprung zum Bauen crazy?“, Auftrag an den Balancing-Chat; noch nicht gebaut, nicht simuliert): Liegt ein starkes Ministry direkt hinter einem schwachen, wird das Bauen zur Mauer – Beispiel Lukas: Jugendgottesdienst bauen 2,61T, davor Krabbelgruppe Stufe 42 mit 4,32B pro Durchlauf und 464,4B für die nächste Stufe (Bauen = 5,6 × Stufen-Preis, ohne Kartenstärke wären es ca. 0,1–0,2 ×). Ursache: `kostenFaktor` (Kartenstärke, `kostenStaerkeHochzahl` 1) gilt je Platz einzeln, auch für `freischaltKosten`. Vorschlag Claude (Auswahl Lukas: Variante 1): fürs Bauen das Mittel aus dem Kostenfaktor des vorherigen und des eigenen Platzes nehmen, Stufen-Preise unverändert. Offen für den Balancing-Chat: welches Mittel (geometrisch/arithmetisch), `npm run sim:prestige` vorher/nachher (Prestige-Ziel ca. 24 h), dann Plan + Go Lukas.

- **Studio-Log nachtragen** (aufgefallen 0.44.0): Einträge 0.42.0 und 0.43.0 fehlen im „twoyears Studio“-Log (Tageszählung Sa 05.12. dadurch zu niedrig).

- **Pass: Fortschrittsbalken** (aus 0.48.0, Annahme Claude): beim Öffnen weggescrollt – auf dem iPhone ansehen.
- **AUTO-Preis festgeschrieben prüfen** (Balancing-Chat, `docs/BALANCING-PRUEFEN.md` offen, aus 0.48.0).

## Offen aus älteren Versionen (Auszug; Wortlaut und Rest in `docs/ARCHIV.md`)
- Review 0.36.0, bewusst offen (Vorschlag Claude): (a) Stand/Tempo/Eva mit Zeit in der Zukunft (Uhr stand einmal weit vor) bleiben bis dahin eingefroren – Preis für den Schutz vor Uhr-Tricks; bei Spieler-Meldungen nachschärfen (z. B. Grenze „höchstens jetzt + 1 Tag“). (b) Android: nach Neuladen mit offenem Fenster tut das erste Zurück nichts (iPhone nicht betroffen). (c) Icon (D8) nicht weiter verkleinert – PNG schon gut, oxipng/zopfli fehlen hier.
- Lukas entscheidet: eigenes Supabase-Projekt für Idle Church („manna“ wird mit einer anderen App geteilt). E-Mail-Login ist ab 0.36.0 ganz entfernt (Aufräum-Analyse S9; käme bei Bedarf als neue Funktion zurück). Plausibilitätsprüfung Prestige/Event-Sterne kommt mit der Server-SQL 0.36.0.
- Push bei neuem Feedback: ntfy-Token im Supabase Vault fehlt (siehe Wünsche oben).
- Auf dem echten iPhone/Android prüfen (bisher nur Chromium): Gestensteuerung/untere Leiste (A16), CSP, Full-Art-Karten, Pfarrer-/Eva-Tippflächen, Event-Rangliste mit Konto, Prüfungen/Gaben (0.35.0).
- ✅ 0.36.0: Unbenutzte Reste gelöscht (Vogelbilder alt, `charakterBereich`, `weganfangFrei`, alte Spitzname-Texte, `TEXTE.flug.neueKarte`, weitere 9 Texte, 5 tote Funktionen, E-Mail-Login), Lint ohne Warnungen.

## Offen / Später
- Chance auf seltene Karten im Prestige-Fenster anzeigen.
- Weitere Quest-Truhen (z. B. Eisentruhe).
- Quest-Leiste verdeckt beim Scrollen kurz das Gebäude darunter – bei Bedarf fragen.
- Weißes Fenster beim Start: ab 0.42.0 abgesichert (Hinweis begrenzt, erst nach 0,8 s; im Browser nicht nachstellbar) – auf dem iPhone bestätigen.
- Karte federt nicht / Fenster runterziehen (0.42.0): nur im Browser getestet – auf dem iPhone bestätigen.
- Neuigkeiten-Meldung (großes Fenster) nur nach Freigabe Lukas; Claude schlägt vor, wenn genug Neues da ist (CLAUDE.md Regel 13).
- Filter „Aktuell live“: Charaktere ohne Ministry immer angezeigt (Annahme Claude) – bestätigen. Ab 0.38.0 zeigt er nur gewählte Charaktere.
- Josua wirkt auf der Auswahlseite immer, auch wenn er danach nicht gewählt wird (Annahme Claude 0.38.0) – bestätigen.
- Kartenrahmen im Spiel mit ausgefranstem Außenrand – Lukas fragen.
- Erfolg „Gesammelte Karten“ Stufen 25/50/75/100 (Vorschlag Claude) bestätigen; Zachäus +0,1/Level (Annahme Claude) bestätigen; AUTO ohne Charakter (Annahme Claude) bestätigen.
- Daniel Lv. 7 bringt pro Stunde so viel wie Lv. 6 (Vorschlag Claude: 3/55 min).
- „Chance auf“ im Shop zeigt keine seltenen Ministries – Lukas entscheidet.
- Spielwelt-Figuren aus 0.17.0 hochgerechnet/weich – nur auf Wunsch neu generieren.
- Kauf-Knöpfe am Ministry und Hinweise noch im alten Papier-Stil – angleichen?
- Simulation um Karten/Truhen/Charaktere/Karren/Tempo erweitern.
- Höhere Karten-Level, weitere Truhen/Seltenheiten, Sound, eigener Ministry-Kartenrahmen, weitere Deko.
- Offline-Grenze: Monetarisierungs-Planung sagt später 6 h (Kauf: 12 h).
- Test auf Lukas' iPhone: 0.18.x und 0.19.x.
- Alte Zweige `v0.7.0-parallel`, `v0.18.1` löscht Lukas in GitHub.
