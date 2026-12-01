# Idle Church – Bauzeiten (für Prognosen in G1)

Vor jeder Prognose lesen. Nach jedem Update eine Zeile ergänzen und die Faustregeln nachschärfen (Wunsch Lukas, 01.12.2026: „wir sind ein professionelles Game-Studio“).

## Faustregeln (Stand 0.20.0)
- Code-Pakete laufen parallel als Subagents. Dauer je Paket: kleine Werte/Bugfixes ca. 2–5 min, Animationen/Anzeigen ca. 6–10 min, neue Systeme (Seltenheit, Truhen, Charaktere) ca. 10–15 min, Layout + Gerätefehler ca. 15 min. Parallel ≈ längstes Paket + 5 min Puffer.
- Canva: Generieren + Export + Freistellen pro Bild ca. X min (nach 0.20.0 eintragen). Läuft parallel zum Code.
- Abschluss (version.json, Docs, Release-Plan-Doc, Sheet): ca. 5–10 min.
- Fehler der ersten Schätzung 0.20.0: 4 h geschätzt, Code war nach ~30 min fertig → nicht pro Zeile rechnen, sondern pro paralleles Paket.

## Protokoll
| Version | Inhalt | Start | Prognose (erste) | Code fertig | Canva | Fertig gebaut | Abweichung |
|---|---|---|---|---|---|---|---|
| 0.20.0-1 | 15 Aufträge + 5 Charaktere, 4 Code-Pakete (A 2 min, C 6 min, B 11 min, D 15 min), 11 Canva-Bilder | 08:16 | 12:30 | ca. 08:48 | läuft | offen | offen |
