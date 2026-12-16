# Idle Church – Balancing (ab 0.22.0, Wunsch Lukas)

Einstieg für jeden Chat, der sich um Balancing/Economy kümmert. Ablauf Schritt für Schritt: `.claude/skills/werte-checken/SKILL.md`.

## Wo stehen die Werte?
Alle Spielwerte stehen in `js/inhalte/` (feste Regel: Logik rechnet nur damit, ein Test prüft die Trennung):
- `regeln.js` – globale Faktoren (Karten pro Level, Prestige, Tempo, Chancen, Level-Rahmen …)
- `plaetze.js` – Kosten, Ertrag, Dauer pro Platz 1–7 (`DAUER_FAKTOR`, `PLAETZE`)
- `ministries/*.js` – je Ministry Start-Faktoren und Level-Boni der Karte
- `mitarbeiter/*.js` – je Charakter Wirkung pro Level
- `truhen.js`, `quests.js`, `erfolge.js`
- `pass.js`, `kartenshop.js`, `trades.js` (Reiter „Pass & Shop“) und `events/*.js` (Reiter „Event“) – ab 0.33.0 im Werkzeug und im Sheet.
- Ab 0.33.0 (Auftrag Lukas: alles Balancing an einem Ort): Das Werkzeug liest **jede** Datei in `js/inhalte/` außer `texte.js` und `index.js`; neue Dateien kommen automatisch dazu, ein Test (`tests/balancing.test.mjs`) schlägt fehl, wenn eine fehlt.

## Werkzeuge
- `npm run balancing -- export [--json datei] [--tsv]` – alle Zahlen mit Pfad und Erklärung.
- `npm run balancing -- apply aenderungen.json [--probe]` – ändert genau die genannten Zahlen in den Inhalts-Dateien (Rest bleibt byteidentisch, Prüfung nach dem Schreiben). `--probe` = nur prüfen.
- `npm run sim` (ein Durchlauf, Spielertypen „viel“/„wenig“), `npm run sim:prestige` (viele Prestiges; ab 0.23.1 mit Quests, Pass-XP pro Quelle/Tag, Pass-Stufe nach Tag, Takt = aktive Sekunden pro Kauf und längste Lücke ohne Kauf; ab 0.33.0 Segen-Haushalt je Quelle/Tag mit Pfarrer, Erfolgen, Mose, Paulus, Ruth; 4. Angabe = gekaufte Truhe, z. B. `npm run sim:prestige -- 40 3 0 silber`). Nicht simuliert: Karten-Shop, Trades, Event.
- **Ab 1.5.2:** alle Simulationen rechnen mit den Schaltern, die auf dem Server an sind (`werkzeuge/live-schalter.mjs`: `charakterlevel30`, `gabenneu`, `dreieinigkeit`, `passbonus`, `multiplayer`; Stand 16.12.2026). Ältere Zahlen in dieser Datei sind mit den Voreinstellungen (alles Neue aus) gerechnet; nachrechnen mit `SCHALTER=aus npm run sim:prestige`. Legt Lukas einen Schalter um, die Liste dort nachziehen.

## Stand 0.33.0 (02.12.2026, gebaut, Go Lukas)
- `kostenStaerkeHochzahl` 1 (vorher 0,9): Viel-Spieler ab Prestige 6 ca. 23–24 h, ab 31 ca. 29–31 h (aus der Simulation).
- `ersterLaufKostenFaktor` 0,05 (neu): allererster Durchlauf kostet 5 % → erstes Prestige viel ca. 8,6 h statt 17 h (Sim; echte Spieler bisher schneller).
- Nach einer Woche Live-Daten (Skill „Werte live checken“) beide Werte nachprüfen.

## Stand 0.72.0 (09.12.2026, Prüfung aller offenen Zeilen + Simulation berichtigt)
- **Fehler in der Simulation behoben (0.73.0, Go Lukas):** Die vier Quest-Arten aus 0.68.0 (Pfarrer, Vögel, Tempo, Korb) wurden nie gezählt und blockierten alle Quest-Plätze (nur ca. 3 Quest-Truhen/Tag). Jetzt zählen sie, und der Sim-Spieler drückt den Tempo-Knopf (`OHNE_TEMPO=1` = ohne). Die Zahlen „Sim 0.72.0“ in `BALANCING-PRUEFEN.md` (46 / 123 Tage, 325 / 77 Segen) stammen noch aus der alten Rechnung.
- Aus der Simulation neu (`npm run sim:prestige`, 40 Prestiges, 3 Durchgänge, ca. 8 min): Viel-Spieler Prestige 2–5 Ø 18 h, 6–30 Ø 20–22 h, 31–45 Ø 23 h (40 Prestiges in 35 Tagen; ohne Tempo-Knopf 46 Tage); Wenig-Spieler ca. 2,6 Tage je Prestige (105 Tage). Segen: viel 389/Tag (Quests 55), wenig 89/Tag.
- Pass in der Sim neu: Viel-Spieler Stufe 25 an Tag 10 (Ziel Tag 12), Wenig-Spieler Stufe 14 an Tag 14 – passt, kein Handlungsbedarf (Quest-Truhen bringen jetzt 135 XP/Tag).
- Aus den Live-Daten (05.–09.12.): Quest-Truhen sind die größte Quelle (25 % Segen, 39 % Karten, ca. 16 je Spielstunde; Sim jetzt ca. 7 je Spielstunde, 14 % der Segen). Prestige 10–19 Median 31 h (6 Meldungen) – echte Spieler sind langsamer als der Sim-Viel-Spieler.
- Beobachten: Kain Lv. 10 (15 Segen/h, braucht nur Abel Lv. 1), Isaak Lv. 10 (bis ×4,6). Lukas 09.12.2026: vorerst nichts ändern.

## Ziele (Stand 01.12.2026)
- Prestige: Viel-Spieler ca. 24 h pro Prestige, darf schwanken, soll auf Dauer bei ca. 24 h bleiben (nicht schneller werden); erstes Prestige nach wenigen Stunden (Wunsch Lukas, 01.12.2026 – umsetzen in 0.24.0).
- Pass: Viel-Spieler Stufe 25 nach ca. 12 Tagen (Wunsch Lukas), Wenig-Spieler ca. Stufe 13–15 nach 14 Tagen (Vorschlag Claude).
- Takt: aktiv nie länger als ca. 2–3 min ohne sinnvollen Kauf (Vorschlag Claude).
- Nach Release: echte Prestige-Zeiten (Supabase `idlechurch_prestige_zeiten`) mit der Sim vergleichen, Spielertypen der Sim anpassen (Plan F, Go Lukas).

## Live-Daten
Skill „Werte live checken“ (Supabase `idlechurch_nutzung_*`): echte Quellen/Senken je Währung, Bau-Zeiten, Sitzungen. Stand 02.12.2026 (2 Tage, 3–5 Spieler): Prestige ab dem 2. Durchlauf deutlich schneller als das Ziel (Platz 7 nach ca. 4 h), Segen-Quelle/Senke 1,05.

## Sheet
„Idle Church – Balancing“ `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` (Drive-Ordner „Idle Church – Release-Pläne“). Lukas trägt nur in Spalte C neue Werte ein und schreibt „Werte checken“. Nach jedem Release wird Spalte B („Wert im Spiel“) aus `main` aktualisiert.

## Regeln
- Zahlen, die andere Chats im Code ändern (CLAUDE.md Regel 12), stehen in `docs/BALANCING-PRUEFEN.md` (Status `offen`) – bei „Werte checken“ mitprüfen.
- Werte gehen nur über ein normales Update live (Zweig `vX.Y.Z`, `version.json`, „live“ von Lukas).
- Quelle nennen: „aus der Simulation“, „Vorschlag Claude“, „Wunsch Lukas“.
- Alte Spielstände müssen lesbar bleiben – Anzahl der Level/Einträge ändern ist kein Balancing-Wert, sondern ein Auftrag im Update-Auftrag.
