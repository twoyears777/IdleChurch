# Idle Church – Balancing (ab 0.22.0, Wunsch Lukas)

Einstieg für jeden Chat, der sich um Balancing/Economy kümmert. Ablauf Schritt für Schritt: `.claude/skills/werte-checken/SKILL.md`.

## Wo stehen die Werte?
Alle Spielwerte stehen in `js/inhalte/` (feste Regel: Logik rechnet nur damit, ein Test prüft die Trennung):
- `regeln.js` – globale Faktoren (Karten pro Level, Prestige, Tempo, Chancen, Level-Rahmen …)
- `plaetze.js` – Kosten, Ertrag, Dauer pro Platz 1–7 (`DAUER_FAKTOR`, `PLAETZE`)
- `ministries/*.js` – je Ministry Start-Faktoren und Level-Boni der Karte
- `mitarbeiter/*.js` – je Charakter Wirkung pro Level
- `truhen.js`, `quests.js`, `erfolge.js`

## Werkzeuge
- `npm run balancing -- export [--json datei] [--tsv]` – alle Zahlen mit Pfad und Erklärung.
- `npm run balancing -- apply aenderungen.json [--probe]` – ändert genau die genannten Zahlen in den Inhalts-Dateien (Rest bleibt byteidentisch, Prüfung nach dem Schreiben). `--probe` = nur prüfen.
- `npm run sim` (ein Durchlauf, Spielertypen „viel“/„wenig“), `npm run sim:prestige` (viele Prestiges).

## Sheet
„Idle Church – Balancing“ `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` (Drive-Ordner „Idle Church – Release-Pläne“). Lukas trägt nur in Spalte C neue Werte ein und schreibt „Werte checken“. Nach jedem Release wird Spalte B („Wert im Spiel“) aus `main` aktualisiert.

## Regeln
- Zahlen, die andere Chats im Code ändern (CLAUDE.md Regel 12), stehen in `docs/BALANCING-PRUEFEN.md` (Status `offen`) – bei „Werte checken“ mitprüfen.
- Werte gehen nur über ein normales Update live (Zweig `vX.Y.Z`, `version.json`, „live“ von Lukas).
- Quelle nennen: „aus der Simulation“, „Vorschlag Claude“, „Wunsch Lukas“.
- Alte Spielstände müssen lesbar bleiben – Anzahl der Level/Einträge ändern ist kein Balancing-Wert, sondern ein Auftrag im Update-Auftrag.
