# Balancing prüfen

Zuständig: Economy-&-Balancing-Chat (siehe CLAUDE.md, Regel 12).

## Für alle anderen Chats
Du änderst im Rahmen eines Updates eine Zahl (Kosten, Ertrag, Multiplikator, Formel, Drop-Rate, Timer, Belohnung, Prestige-Wert …)? Dann **pro Änderung eine Zeile unten anfügen**, Status `offen`, im selben Commit wie die Änderung. Nicht selbst auf `geprüft` setzen.

## Für den Balancing-Chat
Offene Zeilen durchgehen, mit `npm run sim` / `npm run sim:prestige` prüfen, Ergebnis in „Prüfung“ notieren, Status auf `geprüft` (oder `angepasst` mit neuem Wert) setzen.

| Datum | Version/Zweig | Datei → Wert | alt → neu | Grund | Status | Prüfung |
|---|---|---|---|---|---|---|
