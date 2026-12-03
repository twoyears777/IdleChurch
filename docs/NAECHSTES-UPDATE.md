# Idle Church – Nächstes Update: 0.36.0

Live: 0.35.2 (03.12.2026, 17:37, `main` 58778ad, `0.35.2-1`; Hotfix aus der Aufräum-Analyse Paket A: Update-Falle, Adventskalender bei falscher Uhr, Event-Belohnung bis 31.12., Server-Sicherheit – SQL eingespielt; Release-Plan `1to8e1VaXEMExXZjvt0JAutKCPW0OfLB9KCJGogU3l68`), davor 0.35.1 (03.12.2026, 00:22, `main` 621da88, version.json `0.35.1-1`; Ministry-Level verbessern nur noch die Gabe), davor 0.35.0 (03.12.2026, 00:03, `main` c65a754, `0.35.0-1`; Ministries selbst wählen, Prüfungen und Gaben, Josua würfelt Prüfungen, Pfarrer 5 statt 10 Segen – Release-Plan `1pFI7x1_fjeixPGlvP0Wy50mflMcpeHRIqLExsfGPnZQ`), davor 0.34.0 (02.12.2026, 12:46, `main` efcf3bb, `0.34.0-2`; Release-Plan `1p4CltP_VEzYDO-aRHgNsnEjViLtX-qfq9av5_bT06q4`). 0.36.0 von `main` aus bauen, Zweig `v0.36.0`, version.json dann `0.36.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.36.0“: `1BpLSfayRf_7d_sqpPhVoMtsgQEzCfQrGmcZNE1jifB4`. Design-Leitlinien (Google Doc, vor Design-Arbeit lesen): `1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU`.

Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“, „Anweisungen“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`). Balancing: Sheet „Idle Church – Balancing“, Skill `werte-checken`. Feedback der Spieler: Skill `feedback-checken`.

Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.36.0
- **Aufräum-Analyse** (Lukas, 03.12.2026, alles angekreuzt; Claude Doc „Idle Church – Aufräum- & Qualitätsanalyse“): 0.36.0 = Paket B + C + S3 + S4/S5 + S9, 0.37.0 = Paket D; danach Tags/Zweige (D1/D2), S8 eigenes Supabase-Projekt nach Kosten-Rückfrage. Keine neuen Funktionen.
- Anweisung Lukas (03.12.2026): Alles, was im Planungs-Sheet liegt, kommt ein Update später (nicht in 0.35.0) → hier in 0.36.0.
- **Push bei neuem Feedback (ntfy)** (Lukas, 02.12.2026; verschoben, Sheet-Status „Verschoben“): Auslöser auf dem Server ist gebaut; es fehlt ein ntfy-Zugangs-Token im Supabase Vault (`idlechurch_ntfy_token`), danach Test-Meldung.
- **Designupdate Teil 2** (Lukas, 01.12.2026; braucht Plan + Go): Szenen an allen Ministries (Extra ab Lv. 10), Figuren reagieren aufs Antippen, seltene Momente, Tageslicht passend zur Uhrzeit. Canva immer mit Stilvorlage.
- **Prestige-Tempo nachprüfen** (Balancing-Chat): ab ca. 09.12.2026 mit „Werte live checken“ + `npm run sim:prestige`, jetzt mit Prüfungen/Gaben aus 0.35.0.
- **Baukosten glätten** (aus Zweig v0.35.0 gerettet, nie auf main gelandet; Frage Lukas 02.12.2026 „Sprung zum Bauen crazy?“, Auftrag an den Balancing-Chat; noch nicht gebaut, nicht simuliert): Liegt ein starkes Ministry direkt hinter einem schwachen, wird das Bauen zur Mauer – Beispiel Lukas: Jugendgottesdienst bauen 2,61T, davor Krabbelgruppe Stufe 42 mit 4,32B pro Durchlauf und 464,4B für die nächste Stufe (Bauen = 5,6 × Stufen-Preis, ohne Kartenstärke wären es ca. 0,1–0,2 ×). Ursache: `kostenFaktor` (Kartenstärke, `kostenStaerkeHochzahl` 1) gilt je Platz einzeln, auch für `freischaltKosten`. Vorschlag Claude (Auswahl Lukas: Variante 1): fürs Bauen das Mittel aus dem Kostenfaktor des vorherigen und des eigenen Platzes nehmen, Stufen-Preise unverändert. Offen für den Balancing-Chat: welches Mittel (geometrisch/arithmetisch), `npm run sim:prestige` vorher/nachher (Prestige-Ziel ca. 24 h), dann Plan + Go Lukas.

## Aus 0.35.1 (live 03.12.2026 00:22, Wunsch Lukas) offen / auf dem Gerät prüfen
- **Ministry-Level nur noch Gabe**: Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe (Sprung bei Lv. 10/20/30, offen nach oben für spätere höhere Level, `REGELN.ministryMaxLevel`). Zähl-Gaben mit Rest-Chance. Laufende Spielstände rechnen ihre Platzkosten einmal neu. Sim: 40 Prestiges viel 42 → 42 Tage, wenig 110 → 103. 3 Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- Offen / Vorschlag Claude: Update-Meldung 0.35.1 enthält die Punkte von 0.35.0 mit (die meisten springen von 0.34.0); Pfarrer-Gabe bleibt in ganzen Segen (gerundet); Versionsverlauf 0.33.0/0.34.0 nachgetragen.

## Aus 0.35.0 (live 03.12.2026 00:03) offen / auf dem Gerät prüfen
- **Ministries selbst wählen, Prüfungen und Gaben** (Idee Lukas, selbstständig gebaut und veröffentlicht auf Auftrag Lukas): Seite „Neuer Durchlauf“ nach jedem Prestige, 10 Prüfungen (ab Prestige 3/10/25: 1/2/3), 13 Gaben, Josua würfelt/streicht Prüfungen. Werte `js/inhalte/pruefungen.js`.
- Aus der Simulation (`npm run sim:prestige`, 40 Prestiges Ø Tage viel/wenig): vorher (mit Pfarrer 5) 41/115; neu volle Gaben ≈ 25 % schneller → Faktor-Gaben halbiert → 41/109 (viel gleich, wenig etwas schneller); ohne Gaben 62/142. 5 neue Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- **Weniger Segen**: Pfarrer 10 → 5 Segen (Go Lukas), Zeile in `docs/BALANCING-PRUEFEN.md` offen. Hinweis Review: Pfarrer-Segen wird gerundet (Prüfung ×0,5 → 3, Gabe ×1,25 → 6).
- Offen / Vorschlag Claude: alle Werte, Prüfungs-/Gaben-Texte und Neuigkeiten sind Vorschläge; kein eigenes Symbol oben für laufende Prüfungen (sichtbar im Prestige-Fenster und auf der Auswahlseite); vor „Los geht's!“ läuft der Durchlauf im Hintergrund schon (Platz 1 gebaut, vernachlässigbar); die Simulation nimmt immer „Empfohlen“. Nur Chromium geprüft (360/384/390/440 px), echtes iPhone steht aus.

## Aus 0.34.0 (live 02.12.2026 12:46) offen / auf dem Gerät prüfen
- Aus dem Sheet (Haken „Alles bauen“, 02.12.2026): Zierleiste auch unter der Kopfleiste (gespiegelt, nur Hauptspiel), ×3-Feld am Tempo-Knopf nicht mehr von der Leisten-Kante verdeckt (auch im Event), Spenden oben groß mit „+x/s“ daneben (`spendenEinpassen` in `rahmen.js`, Variablen in `design/thema.css`), Quest-Fenster ca. 8 % niedriger.
- Profil-Karte in der Rangliste (Zeile antippen, auch man selbst; kein Schalter – Wunsch Lukas): Platz, Prestige, Ministry-Stufen, Charaktere, beste 3 Karten klein. Server-RPC `idlechurch_profil` (angewendet).
- Push bei neuem Feedback: Auslöser auf dem Server gebaut (Meldung ohne Text, Thema im Vault). **Offen:** ntfy.sh lehnt Meldungen vom Supabase-Server ohne Konto ab (429, geteilte Server-Adresse) → Lukas legt ein kostenloses ntfy-Konto an und trägt ein Zugangs-Token im Supabase Vault als `idlechurch_ntfy_token` ein; danach Test-Meldung. **Verschoben** auf Wunsch Lukas (02.12.2026, Sheet-Status „Verschoben“); der Auslöser bleibt auf dem Server und stört nicht (Fehler beim Senden werden geschluckt).
- Offen / Vorschlag Claude: dritte Statistik ist „Charaktere“ statt „schnellste Prestige-Zeit“ (steht nicht im Spielstand); Texte `TEXTE.profil` und Neuigkeiten sind Vorschläge; bei langen Zahlen wird der Spenden-Betrag kleiner eingepasst (390 px: ca. 24 px statt 34 px), bei 360 px bzw. extremen Werten rutscht „+x/s“ unter den Betrag – immer daneben ginge nur, wenn ein anderes Kopf-Feld schmaler wird; Event-Rangliste ist nicht antippbar; Hinweistext beim Laden der Rangliste ist dunkel auf Holz (im Profil-Fenster hell). Nur in Chromium geprüft (360/390/440 px), echtes iPhone steht aus.

## Aus 0.33.0 (live 02.12.2026 11:43) offen / auf dem Gerät prüfen
- **Balancing zentral** (Auftrag Lukas, 02.12.2026, Balancing-Chat; gebaut auf `v0.33.0`, `0.33.0-1`): Werkzeug liest alle Dateien in `js/inhalte/` (neu: Pass, Karten-Shop, Trades, Event; Test gegen vergessene Dateien), Balancing-Sheet auf 0.32.0 + Tabs „Pass & Shop“/„Event“, `npm run sim:prestige` mit Segen-Haushalt, alle 20 offenen Zeilen in `docs/BALANCING-PRUEFEN.md` geprüft. Werte (Go Lukas): Pfarrer-Pause 10 → 30 min, Paulus 40–60 → 15–25 Segen, Salomo 1 % + 0,25 → 0,5 % + 0,1 je Level.
- **Prestige-Tempo** (Wunsch Lukas, Go 02.12.2026; gebaut `0.33.0-2`): `kostenStaerkeHochzahl` 0,9 → 1 (viel ab Prestige 6 ca. 24 h) und neuer Rabatt im allerersten Durchlauf `ersterLaufKostenFaktor` 0,05 (erstes Prestige viel ca. 8,6 h statt 17 h, aus der Simulation). Nach einer Woche mit „Werte live checken“ nachprüfen.
- Aus dem Sheet (Haken „Alles bauen“, 02.12.2026): Erfolge erweitert (mehr Stufen, 20 Karten-Belohnungen, neu: Prestige, Quests, Events in den Top 10, Entdeckte Vogelarten), Hinweis-Pfeil (`js/logik/hinweise.js`), Vogel-Update (12 Arten, `js/inhalte/voegel.js`, `js/logik/voegel.js`, `design/voegel.js`), Event-Landschaft (Deko je Ministry in `design/eventwelt.js`, Start auf dem ersten Ministry), Zierleiste über der unteren Leiste (`--leiste-kante`), App-Icon (Kirche), Shop-Reroll (25 Segen, ×2, Reset 0 Uhr), Balancing (schon vorher gebaut).
- Prestige-Zeiten: Server speichert alles; der Nutzungsdaten-Tracker zählte Prestiges doppelt (Aktion „prestige“ + „prestigeAusfuehren“) → behoben. Der erste Prestige nach dem Update auf 0.23.0 wird weiter absichtlich nicht gemeldet (Messung unvollständig).
- Nebenbei behoben: Event-Wiese lud nicht (relativer Pfad in `--wiese-bild`, 404), Medaillen lagen beim Scrollen über der Kopfleiste.
- Canva: neues Export-Design `DAHckpSpCPI` Seiten 2–9 (8 Generierungen, 26 Bilder), alle im Drive + Übersicht-Sheet (Zeilen 270–295). Ein versehentlich angelegtes leeres Canva-Doc `DAHckqDnY9U` kann Lukas löschen.
- Zahlen: 7 neue Zeilen 0.33.0 in `docs/BALANCING-PRUEFEN.md` (offen): Reroll, Vögel, Erfolge (5).
- Auf dem Gerät prüfen (nur Chromium 390/440 px): Pfeil kann Teile der Welt verdecken (z. B. Dach, BAUEN-Knopf); Vogel-Sprechblase am rechten Rand unter den festen Knöpfen; Schneemänner/Iglu sind hell auf hellem Schnee; Tempo-Knopf liegt bei 360 px im Event über der Krippe; App-Icon auf dem Homebildschirm (ggf. App neu hinzufügen).
- Offen / Vorschlag Claude: alle 12 Funfacts, Erfolgs-Stufen und Neuigkeiten sind Vorschläge; Elster-Funfact (Spiegeltest) ist umstritten; Event-Quests zählen nicht für „Abgeschlossene Quests“; Eva, Pfarrer, Trades und Ministry-Münzen lösen keinen Pfeil aus; Reroll-Ausgaben laufen im Tracker unter eigener Quelle; alte Bilder `assets/welt/vogel-1/2.webp` sind unbenutzt; Vögel fliegen auch bei „Bewegung reduzieren“ (ohne Flügelschlag).

## Aus 0.32.0 (live 02.12.2026 09:57) offen / auf dem Gerät prüfen
- Aus dem Sheet (Haken „Alles bauen“): Fähigkeiten-Titel, Hitbox Pfarrer + Eva, Truhen-Bestätigung mit Verteilung, Trades, Seltenheit Episch, Mose, Paulus, Salomo, Ruth, Josua. Zahlen: 9 Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- Canva: Export-Design Seiten 92–102 (11 Generierungen): Spielwelt- und Karten-Figuren der 5 Charaktere, Full-Art Mose/Paulus, Episch-Rahmen, Dornbusch + Flamme, Manna, Getreidefeld, Trade-Sprechblase, Truhen-Tafel – 19 Dateien aus Canva + 1 selbst gezeichnet (Trade-Zipfel); alle 20 im Drive „Idle Church – Assets“ und im Übersicht-Sheet (Zeilen 250–269).
- Auf dem Gerät prüfen (nur Chromium 390/440 px geprüft): Tippflächen Pfarrer/Eva, Trade-Fenster (ab 0.32.0-2: Blase in 9 Teilen unverzerrt + eigener Zipfel, hängt unter der Figur, wenn oben kein Platz ist), Full-Art-Karten (Lesbarkeit, Schimmer), Manna 4–12 Uhr, Paulus-Reise über 3 h, Josua-Auswahl beim Prestige, Ruth-Vorrat.
- Offen / Vorschlag Claude: Paulus „läuft von Ministry zu Ministry“ nicht gebaut; Pfarrer ist ganz oben unter Kopfzeile/Quests nicht antippbar; Garantie-Zähler zählt nur gekaufte Silbertruhen; per Trade gibt es nur Karten, die man schon hat; Titel der 25 alten Fähigkeiten und alle Neuigkeiten sind Vorschläge; Balancing-Sheet „Wert im Spiel“ aktualisieren (Skill `werte-checken`, Teil C).
- Anweisung Lukas (02.12.2026, Sheet-Tab „Anweisungen“ Nr. 3): Alles soll nicht „brauchbar“ aussehen, sondern sauber gearbeitet sein.

## Aus 0.31.0 (live 02.12.2026 00:03) offen / auf dem Gerät prüfen
- **Lukas testet:** A16 als Homebildschirm-App mit Gestensteuerung (untere Leiste bündig?) – der Fehler ist nur simuliert (24–30 px unter dem Rand), nicht auf echtem Gerät bestätigt. Gezeichnete Zeichen ▼, ▾ und Haken ✓ bei fertigen Erfolgen ansehen (im Check nur ✕, ▲, ▸ gesehen).
- Android (gebaut): Lücken-Ausgleich nur noch iOS (`js/system/bildschirm.js`), Zeichen ✕ ▲ ▼ ▸ ▾ ✓ als SVG (`design/aussehen.js`, `.zeichen`), Geräte-Check `npm run geraete` (frischer Spielstand, Chromium – kein echter Samsung-Browser, kein Event-Lauf). ∞ bleibt Systemschrift.
- Vorschlag Claude, nicht gebaut: Hinweis „Browser aktualisieren“ für sehr alte Browser (< Chrome 105 / Samsung Internet 20, sonst braune Fläche).
- Stau vor dem Bibel-Karren: nur in Chromium (390/440 px) geprüft; Abstände und Zeiten Vorschlag Claude. Neuigkeiten 0.31.0 sind Vorschlag Claude (B2 war leer) – Lukas kann sie anpassen.

## Aus 0.30.0 (live 01.12.2026 23:14) offen / auf dem Gerät prüfen
- Dorfrand oben (Teich, Pavillon, Picknicktisch, Heuballen, Rosenbogen, Zaun, Hecke; Feldwege seit 0.30.1 entfernt) + Zaun/Hecke/Mauer/Rosenbogen zwischen den Ministries. Geprüft nur in Chromium (390/440 px), Deko-Prüfer nicht im Repo. Oben rechts liegen feste Knöpfe (Event/Shop) – dort nichts hinstellen.
- Kulisse (Pavillon, Steg, Picknicktisch, Rosenbogen) ist für spätere Charaktere gedacht (Lukas). Bei mehr Plätzen nach Prestiges: `DORF_DEKO` skaliert wie die Deko (`DEKO_WELTHOEHE`), neu prüfen.

## Aus 0.29.0 (live 01.12.2026 22:59) offen / auf dem Gerät prüfen
- Passanten über die ganze Straße (bis 4 gleichzeitig), 5 neue Passanten + Pfarrer (Canva Export-Design Seiten 85–87). Pfarrer läuft in eigener Ebene vor den Gebäuden (sonst nicht antippbar). Nur in Chromium geprüft: auf dem iPhone Antippen, Größe der Tippfläche, Akku/Ruckeln bei 4–5 Figuren prüfen.
- Balancing-Chat: Zeile 0.29.0 in `docs/BALANCING-PRUEFEN.md` (Pfarrer 10 Segen / 5 min / 10 min Pause) – Status offen.
- Neuigkeiten 0.29.0 und die neuen Passanten-Motive sind Vorschläge von Claude – Lukas kann sie anpassen.

## Aus 0.27.0/0.27.1/0.28.0 (live 01.12.2026) offen / auf dem Gerät prüfen
- Brot-Szene (nach ≥ 30 min weg, auf dem Wiesenstreifen unter dem Markt), Passanten (alle 25–45 s), Marktplatz quadratisch + neue Plätze, Straße unten als Serpentine, Weihnachts-Bereich neu, Deko zwischen den Ministries mit Animationen (Rauch, Taube, Gießen, Drachen) – alles nur im Browser (Chromium) geprüft, nicht in Safari/WebKit (hier nicht installiert).
- Prüf-Werkzeuge (nicht im Repo, bei Bedarf neu schreiben): Marktplatz-Prüfer (alle Plätze sichtbar, Straße/Uhren/Tempo-Knopf), Deko-Prüfer (Straße, Ministry-Teile, Deko untereinander; mehrfach laufen lassen, weil die Ministries zufällig gezogen werden).
- Deko skaliert mit der Welthöhe (`DEKO_WELTHOEHE`): bei mehr Plätzen nach vielen Prestiges neu prüfen.
- Neuigkeiten 0.27.0/0.28.0 sind Vorschläge von Claude (B2 war leer) – Lukas kann sie anpassen.

## Aus 0.26.0 (live 01.12.2026 20:58) offen / auf dem Gerät prüfen
- Straße (Serpentine, Haupt- + Event-Welt), Schmetterlinge vor Marktständen (liegen jetzt auch vor Gebäuden), Pass-Belohnungsbahn (Zustände „Abholen“/Haken nur im Code geprüft, Screenshot nur mit gesperrten Stufen), Ultra-Rahmen auf Elias/Evas Karte, Update-Meldung mit „OK“ (nicht im Browser angesehen). Canva Export-Design Seiten 74–76.
- Neuigkeiten-Feld A2/B2 im Update-Auftrag: nach „Alles bauen“ Vorschlag eintragen, beim Release nach `TEXTE.update.neuigkeiten`.
- Vorschlag Claude: Bei 390/440 px schwingt die Straße nur ±44 px (Ringe/Knöpfe begrenzen) – mehr Schwung ginge nur hinter den Knöpfen.

## Aus 0.25.0 (live 01.12.2026 15:46) offen / auf dem Gerät prüfen
- Lichterkette an allen Event-Ministries (auch ungebaut), Geschenke im Event mit Truhen-Animation, Winterwonderland-Deko (Tanne, Rentier, Marktbude, Schneezaun, Eislaufbahn; Canva Export-Design Seiten 71–73), Event-Quests wie im Hauptspiel, Karten-Shop (3 Felder, alle 4 h), Nutzungsdaten (Schalter „Nutzungsdaten teilen“, Supabase-Migration `werkzeuge/supabase-0.25.0-nutzungsdaten.sql` schon angewendet, Skill „Werte live checken“).
- 0.25.0-2: Event-Rangliste lesbar (dunkle Schrift in den Zeilen, Bugfix Lukas).
- Offen (Vorschlag Claude, Lukas entscheidet): Pass-XP für Karten-Shop-Kauf? Belohnungsfenster nach Kauf? Shop-Karten antippbar? Lichterkette an ausgegrauten Gebäuden zu hell? Silbertruhe pro Segen günstiger als Karten-Shop (Balancing-Chat).
- Balancing-Chat: Zeilen 0.25.0 in `docs/BALANCING-PRUEFEN.md` (Event-Quests, Karten-Shop) – Status offen.
- Auf dem Gerät prüfen: Karten-Shop (Kauf, Countdown, Neuladen 0/4/8/… Uhr), Schalter „Nutzungsdaten teilen“, erste Daten in Supabase (`idlechurch_nutzung_*`), Event-Deko und Lichterketten auf dem iPhone, Event-Rangliste lesbar.

## 0.24.1 (Event-Nachbesserung, Wunsch Lukas 01.12.2026)
- Event-Ministries alle baubar, aber Baupreise über 24 Tage (`bauenKosten`, Sim `werkzeuge/event-simulation.mjs`), Schneehaube statt Linie, Kalender ohne Texte, Knopf „Zurück zum Spiel“ oben links, Eventseite neu (Banner, Countdown, Pokale, Top-Karten), Event für alle zurückgesetzt (Stand-Version 2, Türchen wieder zu, Rangliste geleert).

## Aus 0.24.0 (Weihnachts-Event, live 01.12.2026 14:07) offen / auf dem Gerät prüfen
- Event endet 25.12.2026 18:00 (Rangliste 24.12. 18:00), danach verschwinden Knopf und Lauf automatisch. Für das nächste Event: neue Datei in `js/inhalte/events/` (Vorlage `weihnachten-2026.js`), Texte-Block in `TEXTE.events`, Bilder in `assets/events/<bilder>/`, Server-Zeile in `idlechurch_events`.
- Auf dem Gerät prüfen: echte Event-Rangliste mit Konto (Sterne melden, Platz), Belohnung am 24.12. ab 18:00, Schneefall/Lichterketten auf dem iPhone, Konto-Sync des Event-Stands zwischen zwei Geräten.
- Supabase: Migration `werkzeuge/supabase-0.24.0-event.sql` angewendet. Schummeln bei den Sternen ist nicht abgesichert (nur „steigt nur“ + 20 s Abstand) – Plausibilitätsprüfung offen.
- Balancing-Chat: Zeilen 0.24.0 in `docs/BALANCING-PRUEFEN.md` (Offline 50 %, Hirte, Josef, Gabriel, Weihnachts-Truhe, Staffeln, Kalender) – Status offen.
- Abzeichen „Weihnachten 2026“ nur auf der großen Karte, nicht in der Kartenübersicht.

## Aus 0.23.0 (live 01.12.2026 12:38) offen / auf dem Gerät prüfen
- Release-Plan-Doc 0.23.0: `1qylSh7oXfnQZVJcD-Q9XXYhMvNu5aPeNfNSq1y8T-Os`. Supabase: Tabellen `idlechurch_prestige_zeiten`, `idlechurch_feedback` (beide schon vor dem Release angewendet).
- Pass: Symbol-Position (verdeckt rechts oben teils ein Ministry-Schild), Tempo- und Karten-Belohnungen, Ablauf nach 14 Tagen auf dem Gerät prüfen. Karten im Pass 1: siehe `docs/SPIELKONZEPT.md` → Pass.
- Feedback einmal echt senden und mit „Feedback checken“ lesen; Prestige-Zeiten nach dem ersten echten Prestige in Supabase prüfen.
- Balancing: alle Werte in `docs/BALANCING-PRUEFEN.md` geprüft (0.23.1). Offen: `npm run balancing -- export` kennt `js/inhalte/pass.js` noch nicht (Pass-Werte fehlen im Balancing-Sheet) – Vorschlag Claude, beim nächsten Update ergänzen.

## Aus 0.22.1 (Sicherheit, live 01.12.2026 11:47) offen
- Release-Plan-Doc 0.22.1: `1UpLLxWHaX6ypxEqkeI-0dr2QIM73tWFPUoSIDrvBLtY`. Server-Teil 1 + 2 angewendet.
- E-Mail-Login aus seit Hotfix 0.22.0-3 (`REGELN.emailLogin`, Server-Funktion `idlechurch_email_anmelden` gesperrt). Wieder an: Schalter true + `grant execute … to authenticated`.
- Lukas entscheidet: E-Mail-Provider in „manna“ abschalten? Prestige-Plausibilitätsprüfung für die Rangliste? Eigene Domain/eigenes Supabase-Projekt?
- CSP auf iPhone/Android noch nicht auf dem Gerät geprüft (nur Chromium).
- Beim Sheet-Schreiben: Bereich direkt vorher neu lesen (0.22.1 wurde eine frisch eingetragene Zeile überschrieben).

## Aus 0.22.0 offen / auf dem Gerät prüfen
- Neue-Karte-Animation bei Quest-Truhe, Korb, Prestige, Daniel/Abraham nur eingebaut, im Browser nur mit Silbertruhe getestet.
- Glanz beim Look-Wechsel (Lv. 10) in der Spielwelt nicht per Screenshot geprüft.
- Marktplatz nur mit 7 Plätzen geprüft; Brunnen berührt leicht den Apfelbaum, Ester bei 440 px knapp an einer Blume.
- Feste Animations-Zahlen in `js/ansicht/karten.js` (900/600 ms, Funken) gehören nach `ANIMATION` (aussehen.js).
- Event-Schalter: App-Icon/Manifest nicht umschaltbar; Event-Bilder würden auch bei aus mit in den Offline-Speicher.
- Ungenutzt: Toast-Code „Neue Karte!“ in meldung.js, `TEXTE.flug.neueKarte`.
- Balancing-Werte Lv. 10–30 in `docs/BALANCING-PRUEFEN.md` (Status offen) – prüft der Balancing-Chat.

## Aus 0.21.0 offen / auf dem Gerät prüfen
- E-Mail-Login: Supabase-Dashboard „manna“ → E-Mail-Vorlagen „Magic Link“/„Confirm signup“ um `{{ .Token }}` ergänzen, eigenes SMTP einrichten (sonst kommen keine Codes an). Name + Passwort läuft ohne.
- Entscheidung Lukas: „manna“ wird mit einer anderen App geteilt (gemeinsame Auth-Nutzer) – eigenes Supabase-Projekt für Idle Church?
- Ende-zu-Ende-Test Login vom iPhone (aus dem Container ist Supabase per HTTP nicht erreichbar).
- Fahnenspitze berührt AUTO-Knopf des ersten Ministrys (390 px) – auf Gerät prüfen.
- Unbenutzt: `KARTE_MASSE.charakterBereich`, `weganfangFrei` (aussehen.js), alte Spitzname-Texte in texte.js.

## Auf dem Gerät prüfen (aus 0.20.0)
- Kartenansicht lädt sofort (iPhone); Titel-Kontur Samsung A16 (Grenze Chrome 123 / Samsung Internet 27 = Annahme Claude); Titelschrift A14 (Browser-Version erfragen).
- Ultra-Selten-Rahmenbild fehlt (CSS-Ersatz); bei 360 px Wegrand unter AUTO; Tempo-Knopf kann Ertrag unten rechts verdecken.

## Offen / Später
- Chance auf seltene Karten im Prestige-Fenster anzeigen.
- Weitere Quest-Truhen (z. B. Eisentruhe).
- Quest-Leiste verdeckt beim Scrollen kurz das Gebäude darunter – bei Bedarf fragen.
- Update-Meldung verschwindet nach ca. 3 s – evtl. länger/mit Neuigkeiten.
- Filter „Aktuell live“: Charaktere ohne Ministry immer angezeigt (Annahme Claude) – bestätigen.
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
