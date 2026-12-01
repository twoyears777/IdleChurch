# Balancing prüfen

Zuständig: Economy-&-Balancing-Chat (siehe CLAUDE.md, Regel 12).

## Für alle anderen Chats
Du änderst im Rahmen eines Updates eine Zahl (Kosten, Ertrag, Multiplikator, Formel, Drop-Rate, Timer, Belohnung, Prestige-Wert …)? Dann **pro Änderung eine Zeile unten anfügen**, Status `offen`, im selben Commit wie die Änderung. Nicht selbst auf `geprüft` setzen.

## Für den Balancing-Chat
Offene Zeilen durchgehen, mit `npm run sim` / `npm run sim:prestige` prüfen, Ergebnis in „Prüfung“ notieren, Status auf `geprüft` (oder `angepasst` mit neuem Wert) setzen.

| Datum | Version/Zweig | Datei → Wert | alt → neu | Grund | Status | Prüfung |
|---|---|---|---|---|---|---|
| 01.12.2026 | v0.22.0 | `js/inhalte/regeln.js` → `kartenFuerLevel` Lv. 11–30 | – → 60 … 450 (20 neue Einträge) | Ministries bis Lv. 30 (Wunsch Lukas; Werte Vorschlag Claude) | offen | |
| 01.12.2026 | v0.22.0 | `js/inhalte/ministries/*.js` → Level-Boni Lv. 10–30 (13 Ministries) | – → Muster ertrag 3/1,5, geschwindigkeit 1,25 | Ministries bis Lv. 30 (Wunsch Lukas; Werte Vorschlag Claude) | offen | |
