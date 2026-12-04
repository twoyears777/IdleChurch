# Idle Church – Nächstes Update: 0.41.0

Live: 0.40.2 (04.12.2026, 13:50, `main` 13aaccf, `0.40.2-1`; Hotfix: Charaktere zeigen im aufgeklappten Bonus ihre Wirkung), davor 0.40.1 (04.12.2026, 13:43, `main` b944f01, `0.40.1-2`; Hotfix: Bonus | Malus gleich aufgebaut, MAX-Knopf, nach Updates nur Hinweis „Spiel aktualisiert“ – Neuigkeiten nur nach Freigabe), davor 0.40.0-2 (12:26, keine eigene Meldung), davor 0.40.0 (04.12.2026, 12:20, `main` 8738295, `0.40.0-1`; Prestige-Menü: Vergleich Bonus/Malus, neue Prüfung „Tempo hält kürzer“; Release-Plan `1UlOvhLW8JLc71mihYijt7jl1ddsdf0I8AmDxypyLjcM`), davor 0.39.0 (04.12.2026, 11:47, `main` c2d11a2, `0.39.0-1`; Prestige-Fenster übersichtlicher, keine eigene Update-Meldung (zeigt die von 0.38.0); Release-Plan `1AR5GoA46JIarRmdPV6QEH_Si5-t82mjixeJTaE1TuRk`), davor 0.38.0 (04.12.2026, 11:12, `main` 4f57650, `0.38.0-1`; Charaktere wählen, Prestige-Bonus, MAX-Preis, Album zuklappen, Feedback mit Gerät; Release-Plan `1dFCRgVaKJiFt3Zq8C46sOd7YKLfndhs2SQp7E2xGrSA`), davor 0.37.0 (04.12.2026, 10:10, `main` 27af76a, `0.37.0-1`; Sammelalbum – Kartenübersicht neu, selbstständig gebaut und veröffentlicht auf Auftrag Lukas; Release-Plan `1D-nIJSZ-ErEB_e5IwS4ddnlVFCn0AGmGkUg5bY1__Xs`), davor 0.36.1 (03.12.2026, 22:33, `main` c82b66e, `0.36.1-1`; Hotfix Wunsch Lukas: Profil in der Rangliste zeigt die besten 3 Karten nach Seltenheit, dann Level; Release-Plan `1uwKEVY5qs92_pHIgkfzM1LfAwo7dxxLKhZDn3yt1MsM`), davor 0.36.0 (03.12.2026, 19:07, `main` 7db64c2, `0.36.0-1`; Aufräum-Update aus der Aufräum-Analyse (alle Pakete), Server-SQL `idlechurch_0360_sicherheit` eingespielt; Release-Plan `1BpLSfayRf_7d_sqpPhVoMtsgQEzCfQrGmcZNE1jifB4`), davor 0.35.2 (03.12.2026, 17:37, `main` 58778ad, `0.35.2-1`; Hotfix aus der Aufräum-Analyse Paket A: Update-Falle, Adventskalender bei falscher Uhr, Event-Belohnung bis 31.12., Server-Sicherheit – SQL eingespielt; Release-Plan `1to8e1VaXEMExXZjvt0JAutKCPW0OfLB9KCJGogU3l68`), davor 0.35.1 (03.12.2026, 00:22, `main` 621da88, version.json `0.35.1-1`; Ministry-Level verbessern nur noch die Gabe), davor 0.35.0 (03.12.2026, 00:03, `main` c65a754, `0.35.0-1`; Ministries selbst wählen, Prüfungen und Gaben, Josua würfelt Prüfungen, Pfarrer 5 statt 10 Segen – Release-Plan `1pFI7x1_fjeixPGlvP0Wy50mflMcpeHRIqLExsfGPnZQ`), davor 0.34.0 (02.12.2026, 12:46, `main` efcf3bb, `0.34.0-2`; Release-Plan `1p4CltP_VEzYDO-aRHgNsnEjViLtX-qfq9av5_bT06q4`). 0.41.0 von `main` aus bauen, Zweig `v0.41.0`, version.json dann `0.41.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.41.0“: `1cuXKic0gVlrhWv05768x4T8Nu8CSpzeelQ5tllHPvzA`. Design-Leitlinien (Google Doc, vor Design-Arbeit lesen): `1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU`.

Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“, „Anweisungen“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`). Balancing: Sheet „Idle Church – Balancing“, Skill `werte-checken`. Feedback der Spieler: Skill `feedback-checken`.

Erledigte Versionen stehen in `docs/ARCHIV.md`. Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.41.0
- **Ministry-Level ohne Wirkung** (Sheet Nr. 2, Bugfix): Jede Stufe beim Verbessern soll einen dauerhaften Fortschritt bringen. Braucht Plan + Go.
- **Charakter-Auswahl prüfen** (Balancing-Chat, `docs/BALANCING-PRUEFEN.md`, Status offen): Sim 0.38.0 – Viel-Spieler 41 → 53 Tage für 40 Prestiges, Wenig-Spieler 104 → 135, Davids Segen 11 → 1,2 pro Tag. Evtl. mehr Plätze (7 ergab 63 Tage, Streuung groß) oder Ausgleich; ebenso Prestige-Bonus (+0,2 %/Stufe) bewerten.
- **Push bei neuem Feedback (ntfy)** (Lukas, 02.12.2026; verschoben, Sheet-Status „Verschoben“): Auslöser auf dem Server ist gebaut; es fehlt ein ntfy-Zugangs-Token im Supabase Vault (`idlechurch_ntfy_token`), danach Test-Meldung.
- **Designupdate Teil 2** (Lukas, 01.12.2026; braucht Plan + Go): Szenen an allen Ministries (Extra ab Lv. 10), Figuren reagieren aufs Antippen, seltene Momente, Tageslicht passend zur Uhrzeit. Canva immer mit Stilvorlage.
- **Neue Prüfung „Tempo hält kürzer“ prüfen** (Balancing-Chat, aus 0.40.0, `docs/BALANCING-PRUEFEN.md` offen): ×0,5 Tempo-Dauer, Ausgleich Blasorchester, nicht simuliert.
- **Prestige-Tempo nachprüfen** (Balancing-Chat): ab ca. 09.12.2026 mit „Werte live checken“ + `npm run sim:prestige`, jetzt mit Prüfungen/Gaben aus 0.35.0 und Charakter-Auswahl aus 0.38.0.
- **Baukosten glätten** (aus Zweig v0.35.0 gerettet, nie auf main gelandet; Frage Lukas 02.12.2026 „Sprung zum Bauen crazy?“, Auftrag an den Balancing-Chat; noch nicht gebaut, nicht simuliert): Liegt ein starkes Ministry direkt hinter einem schwachen, wird das Bauen zur Mauer – Beispiel Lukas: Jugendgottesdienst bauen 2,61T, davor Krabbelgruppe Stufe 42 mit 4,32B pro Durchlauf und 464,4B für die nächste Stufe (Bauen = 5,6 × Stufen-Preis, ohne Kartenstärke wären es ca. 0,1–0,2 ×). Ursache: `kostenFaktor` (Kartenstärke, `kostenStaerkeHochzahl` 1) gilt je Platz einzeln, auch für `freischaltKosten`. Vorschlag Claude (Auswahl Lukas: Variante 1): fürs Bauen das Mittel aus dem Kostenfaktor des vorherigen und des eigenen Platzes nehmen, Stufen-Preise unverändert. Offen für den Balancing-Chat: welches Mittel (geometrisch/arithmetisch), `npm run sim:prestige` vorher/nachher (Prestige-Ziel ca. 24 h), dann Plan + Go Lukas.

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
- Weißes Fenster ploppt beim Start kurz auf (Lukas 04.12.2026, Ursache unklar; Verdacht: Offline-Meldung + Neuladen durch Konto-Abgleich/Update) – Bildschirmaufnahme abwarten.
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
