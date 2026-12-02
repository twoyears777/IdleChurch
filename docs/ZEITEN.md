# Idle Church – Bauzeiten (für Prognosen in G1)

Vor jeder Prognose lesen. Nach jedem Update eine Zeile ergänzen und die Faustregeln nachschärfen (Wunsch Lukas, 01.12.2026: „wir sind ein professionelles Game-Studio“).

## Faustregeln (Stand 0.20.0)
- Code-Pakete laufen parallel als Subagents. Dauer je Paket: kleine Werte/Bugfixes ca. 2–5 min, Animationen/Anzeigen ca. 6–10 min, neue Systeme (Seltenheit, Truhen, Charaktere) ca. 10–15 min, Layout + Gerätefehler ca. 15 min. Parallel ≈ längstes Paket + 5 min Puffer.
- Canva: Generieren + Export + Freistellen pro Bild ca. 1,5–2 min (0.20.0: 11 Bilder in 17 min inkl. Drive/Übersicht-Sheet). Läuft parallel zum Code.
- Abschluss (version.json, Docs, Release-Plan-Doc, Sheet): ca. 5–10 min.
- Fehler der ersten Schätzung 0.20.0: 4 h geschätzt, Code war nach ~30 min fertig → nicht pro Zeile rechnen, sondern pro paralleles Paket.

- Login/Server-Pakete (Supabase, Migration + RPC-Tests) ca. 15 min, neue Charaktere + Spielwelt-Umbau ca. 15 min (0.21.0).
- Canva 0.21.0: 7 Generierungen (14 Bilder) inkl. Export, Schneiden, Drive, Übersicht-Sheet ca. 15 min, parallel zum Code.
- Canva 0.22.0: 7 Generierungen (13 Gebäude + Balken) inkl. Referenzen, Export, Schneiden, Drive ca. 12 min, parallel zum Code; 5 Code-Pakete gleichzeitig ca. 4–8 min.
- Daraus für die erste Prognose: Start + max(längstes Code-Paket, Anzahl Canva-Bilder × 1,7 min) + 10 min (Pakete nacheinander anstoßen, Prüfen, Abschluss). Ab 0.22.0: Canva ≈ 1 min pro Bild (Bogen mit 2 Motiven ≈ 2 min).

- Ab 0.23.0: Neues System mit eigenem Fenster (z. B. Pass) ca. 15–20 min; Subagent mit Supabase-MCP wartet ggf. auf Lukas' Freigabe → früh starten.
- Ab 0.26.0: Optik-Pakete mit Geometrie (Weg/Kurven) + Screenshots in 3 Breiten ≈ 9–10 min (Opus); Fenster-Umbau mit neuen Canva-Grafiken selbst ≈ 5 min, parallel dazu.
- Ab 0.25.0: Sonnet-Pakete mit klarer Ursache ≈ 1 min; Opus-Paket mit neuem System + Screenshots ≈ 7 min; Server-Paket mit Freigabe ≈ 12 min. Deko platzieren (3 Breiten prüfen) zusätzlich ≈ 8 min einplanen.

- Ab 0.32.0: 7 Pakete im selben Arbeitsordner gehen, aber große neue Systeme (neue Seltenheit + Charakter mit Spielwelt-Objekt) ≈ 20–25 min; gleichzeitige Edits an `karten.js` können kollidieren (danach Gesamttest + Screenshots selbst prüfen, ≈ 5 min). Canva: 11 Generierungen inkl. Export/Freistellen ≈ 13 min.

- Ab 0.33.0: 5 Pakete parallel (Sonnet-Paket mit klarem Muster ≈ 4,5 min, Opus-Pakete mit neuem System + Screenshots ≈ 12–17 min, Erfolge mit Karten-Belohnung ≈ 17 min). Canva über `generate-image`: 8 Generierungen (26 Bilder) ≈ 1 min je Generierung, Export + Zuschnitt ≈ 5 min je Schwung. Die Berechtigungsprüfung kann Generierungen ablehnen → vor dem Bauen im Chat ein ausdrückliches Go für die Canva-Liste holen (kostete hier ≈ 15 min Wartezeit). Export-Design darf nicht zu groß werden (102 Seiten = nicht mehr bearbeitbar): neues Export-Design per `copy-design` einer einzelnen Seite.

- Ab 0.34.0: Kopf-/Layout-Paket mit Einpassen + Screenshots in 3 Breiten × 3 Spielständen (Opus) ≈ 13 min; kleines Fenster mit neuer RPC selbst ≈ 12 min. Push/Webhooks von Supabase an fremde Dienste vorab testen: geteilte Ausgangs-Adresse kann dort gesperrt sein (ntfy 429) → Konto/Token einplanen.

## Protokoll
| Version | Inhalt | Start | Prognose (erste) | Code fertig | Canva | Fertig gebaut | Abweichung |
|---|---|---|---|---|---|---|---|
| 0.20.0-1 | 15 Aufträge + 5 Charaktere, 4 Code-Pakete (A 2 min, C 6 min, B 11 min, D 15 min), 11 Canva-Bilder | 08:16 | 12:30 | ca. 08:48 | 08:36–08:52 (11 Bilder) | 08:55 | Prognose 3,5 h zu hoch (echt ca. 40 min) |
| 0.21.0-1 | 8 Aufträge + 2 Charaktere, 4 Code-Pakete (D 1,5 min, A 3 min, C 14 min, B 15 min), 14 Canva-Bilder aus 7 Generierungen | 09:41 | 10:25 | ca. 09:57 | 09:44–09:55 | 10:02 | Prognose 23 min zu hoch (echt 21 min) – Formel passt, Puffer kleiner ansetzen |
| 0.22.0-1 | 6 Aufträge, 5 Code-Pakete parallel (C 4 min, A 5 min, D 6,5 min, E 7 min, B 7,5 min), 14 Canva-Bilder aus 7 Generierungen | 10:44 | 11:20 | ca. 10:52 | 10:46–10:54 | 10:54 | Prognose 26 min zu hoch (echt 10 min) – Canva schneller als 1,7 min/Bild |
| 0.22.1-1 | Sicherheits-Check: Server-Audit + Migration (Claude), App-Audit (Sonnet-Subagent, ~1 min), 5 Code-Fixes, CSP-Test im Browser | 11:33 | 12:10 | 11:38 | – | 11:46 (inkl. Hotfix 0.22.0-3 dazwischen) | Prognose 24 min zu hoch (echt 13 min); Container-Neustart kostete einen Subagent-Lauf |
| 0.23.0-1 | 3 Aufträge: Karten-Fenster (Sonnet, ~1 min), Prestige-Zeiten inkl. Supabase (Sonnet, ~11 min, davon Warten auf Freigabe), Pass „Die gute Rase“ (neues System, Claude selbst ~15 min), 2 Canva-Motive auf 1 Bogen | 11:55 | 12:25 | ca. 12:12 | 12:01–12:09 | 12:12 | Prognose passte gut; großes neues System selbst gebaut dauert ≈ 15–20 min, Supabase-Freigabe kann Subagents blockieren |
| 0.23.0-2 | 4 Aufträge: AUTO-Kosten + Prestige-Chance (Sonnet, ~1,5 min), Belohnungskarten antippen (Sonnet, ~2 min), Feedback-Button inkl. Supabase + Skill (Claude, ~6 min), 1 Canva-Motiv | 12:28 | 12:50 | 12:34 | 12:29–12:31 | 12:35 | Prognose 15 min zu hoch: kleine Systeme mit bekanntem Muster (Fenster, RPC) ≈ 5–8 min |
| 0.25.0-1 | 6 Aufträge, 4 Code-Pakete parallel (A Lichterkette+Animation Sonnet ~0,5 min, B Event-Quests Sonnet ~1 min, C Karten-Shop Opus ~7 min, D Nutzungsdaten+Supabase Opus ~11,5 min inkl. Warten auf Freigabe), 5 Canva-Motive aus 3 Generierungen + Platzierung ohne Überschneidung | 15:24 | 15:55 | ca. 15:36 | 15:28–15:38 (inkl. Drive, Übersicht-Sheet, Screenshots 3 Breiten) | 15:39 | Prognose 16 min zu hoch (echt 15 min); Supabase-Freigabe hielt D auf, Deko-Platzierung mit Screenshots ≈ 8 min |
| 0.25.0-2 | 1 Bugfix (Rangliste weiß auf weiß), Claude selbst, Ursache per Screenshot mit Testdaten | 15:43 | 15:52 | 15:44 | – | 15:44 | Prognose 8 min zu hoch: CSS-Fix mit Screenshot ≈ 1–2 min |
| 0.26.0-1 | 5 Aufträge, 3 Code-Pakete parallel (A Schmetterling Sonnet ~0,5 min, C Update-Meldung Sonnet ~0,5 min, B Straße-Serpentine Opus ~9 min inkl. Screenshots 3 Breiten), Pass-Umbau Claude selbst ~10 min, 3 Canva-Bögen (5 Motive) inkl. Export/Freistellen ~8 min | 20:46 | 21:20 | ca. 20:55 | 20:49–20:53 | 20:56 | Prognose 24 min zu hoch (echt 10 min): parallele Pakete + Canva-Bögen gleichzeitig, längstes Paket (Opus-Geometrie) ≈ 9 min bestimmt die Dauer |
| 0.32.0-1 | 5 Aufträge + 5 Charaktere (neue Seltenheit Episch, Trades, Truhen-Bestätigung), 7 Code-Pakete parallel (Titel Sonnet ~5 min, Hitboxen Sonnet ~14 min, Paulus Opus ~13 min, Trades Opus ~14 min, Salomo/Ruth/Josua Opus ~19 min, Episch + Mose Opus ~22 min, Truhen-Bestätigung Opus ~26 min inkl. Wartezeit), 19 Canva-Motive aus 11 Generierungen | 09:10 | 10:00 | ca. 09:36 | 09:14–09:27 | 09:40 | Prognose 20 min zu hoch (echt 30 min); längstes Paket bestimmt die Dauer, Subagents dürfen keinen lokalen Server starten (Playwright per `page.route`) |
| 0.33.0-4 | 8 Aufträge, 5 Code-Pakete parallel (Reroll Sonnet ~4,5 min, Event-Landschaft Opus ~12,5 min, Vögel Opus ~14 min, Pfeil Opus ~15 min, Erfolge Opus ~17 min), Tracker-Fehler + Zierleiste + App-Icon Claude selbst, 26 Canva-Bilder aus 8 Generierungen | 11:05 | 12:00 | ca. 11:22 | 11:10–11:35 (in zwei Schwüngen, dazwischen Warten auf Go) | 11:42 | Prognose 18 min zu hoch (echt 37 min, davon ≈ 15 min Warten auf das Canva-Go) |
| 0.34.0-1 | 4 Aufträge: Kopfleiste (Zierleiste oben, ×3, Spenden groß, Quests kleiner – Opus-Subagent ~13 min inkl. Screenshots 3 Breiten × 3 Spielstände), Profil-Karte inkl. Supabase-RPC + Tests + Screenshots (Claude selbst ~12 min), Push-Auslöser inkl. pg_net/Vault (Claude selbst ~4 min), kein Canva | 12:20 | 12:55 | ca. 12:34 | – | 12:38 | Prognose 17 min zu hoch (echt 18 min); Push blieb offen (ntfy 429 vom Supabase-Server) |
