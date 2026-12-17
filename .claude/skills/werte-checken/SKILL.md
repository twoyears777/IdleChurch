---
name: werte-checken
description: Idle Church Balancing – neue Werte aus dem Sheet „Idle Church – Balancing“ prüfen, simulieren, ins Update übernehmen; Sheet nach Releases aktualisieren. Auslöser: Lukas schreibt „Werte checken“, „übernehmen“ (Balancing) oder „Balancing-Sheet aktualisieren“.
---

# Werte checken (Balancing)

Regeln aus CLAUDE.md gelten (v. a. Nutzung sparen, Quelle nennen, Live erst bei „live“). Hintergrund: `docs/BALANCING.md`.
Sheet „Idle Church – Balancing“: `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` (Ordner „Idle Church – Release-Pläne“).
Tabs: Anleitung, Regeln, Plätze, Ministries, Charaktere, Truhen & Quests, Erfolge, Protokoll, Pass & Shop, Event (die letzten zwei ab 0.33.0).
Spalten je Werte-Tab (Zeile 1 = Kopf): A Was · B Wert im Spiel · C Dein neuer Wert (Lukas) · D Prüfung / Wirkung (Claude) · E Status · F Datei · G Pfad.
Status (nur diese): leer, `Geprüft`, `Rückfrage`, `Übernommen`, `Abgelehnt`.

## A. „Werte checken“
1. Pro Werte-Tab nur `C2:C` und `E2:E` lesen (get_values); Zeilen mit Wert in C sammeln, dazu F/G dieser Zeilen (gezielt, z. B. `'Plätze'!F5:G5`).
2. Neue Werte als JSON `[{datei, pfad, neu}]` ins Scratchpad, dann `npm run balancing -- apply <json> --probe` (Prüfung: Zahl, Typ, Warnungen bei Vorzeichen/0/×10).
3. Wirkung rechnen, ohne den Arbeitszweig zu verändern: `git worktree add <scratchpad>/bal HEAD`, dort `node werkzeuge/balancing.mjs apply <json>`, dann `npm run sim` und `npm run sim:prestige` jeweils vorher (Hauptordner) und nachher (worktree) laufen lassen (`| tail -15`). Danach `git worktree remove --force <scratchpad>/bal`.
4. In D kurz die Wirkung (nur geänderte Kennzahlen, z. B. „viel: Prestige 1,1 → 0,9 Tage; wenig: P4 5,0 → 4,2 h“ (aus der Simulation)) plus Einschätzung (Vorschlag Claude). In E `Geprüft`; bei Unsinn/Tippfehler `Rückfrage` + Frage in D. Gesammelt in einem Schritt schreiben.
5. Zusätzlich offene Zeilen in `docs/BALANCING-PRUEFEN.md` (Code-Änderungen anderer Chats, Regel 12) genauso prüfen (Simulation vorher/nachher per `git show`), Ergebnis in Spalte „Prüfung“, Status `geprüft`/`Rückfrage`.
6. Vor „übernehmen“: `npm run balancing:check -- --schnell` im worktree (ROT = in D nennen). Bei B. nach dem Übernehmen der volle `npm run balancing:check` (speichert den Stand).
7. Zeile ins Protokoll (Datum, Tab, Was, alt → neu, Status). Chat: 3 Zeilen (geprüft / Wirkung kurz / Rückfragen). Warten.

## B. „übernehmen“ (nach Lukas' Go)
1. Laufenden Update-Zweig `vX.Y.Z` nehmen (sonst von `main` anlegen, CLAUDE.md), `npm run balancing -- apply <json>` mit allen `Geprüft`-Zeilen, `npm test`, `npm run sim`.
2. `version.json` hochzählen, committen, pushen (nicht live).
3. Update-Auftrag im Planungs-Sheet: eine Zeile „Balancing: N Werte (siehe Balancing-Sheet)“, Status `Gebaut`. Balancing-Sheet: E = `Übernommen`, Protokoll ergänzen.

## C. Nach jedem Release (auch Teil des Release-Ablaufs)
1. `npm run balancing -- export --json <scratchpad>/export.json` auf `main`.
2. Pro Tab Spalten A, B, F, G neu schreiben (gleiche Reihenfolge wie Export; neue Werte unten anhängen, entfallene Zeilen: A mit „(entfällt)“ markieren, nicht löschen). Spalte C/D/E nur leeren, wo E = `Übernommen` und der Wert live ist. `Anleitung!B2` = „Version X.Y.Z · TT.MM.JJJJ HH:MM“.
3. Kein erneutes Einlesen zur Kontrolle.

## Wichtig
- Spieler-Texte nie über dieses Sheet ändern (nur Zahlen). Werte, die das Werkzeug als „nicht änderbar“ meldet: Rückfrage.
- Ein zweiter Chat (Balancing/Economy) darf A und B selbst ausführen; Release/Live bleibt beim Haupt-Chat bzw. Lukas' „live“.
