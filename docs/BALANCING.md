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

## Stand 0.33.0 (02.12.2026, gebaut, Go Lukas)
- `kostenStaerkeHochzahl` 1 (vorher 0,9): Viel-Spieler ab Prestige 6 ca. 23–24 h, ab 31 ca. 29–31 h (aus der Simulation).
- `ersterLaufKostenFaktor` 0,05 (neu): allererster Durchlauf kostet 5 % → erstes Prestige viel ca. 8,6 h statt 17 h (Sim; echte Spieler bisher schneller).
- Nach einer Woche Live-Daten (Skill „Werte live checken“) beide Werte nachprüfen.

## Stand 0.72.0 (09.12.2026, Prüfung aller offenen Zeilen)
- Aus der Simulation (`npm run sim:prestige -- 40 6`, dauert ca. 14 min): Viel-Spieler Prestige 2–5 Ø 1,0 Tage, 6–20 Ø 1,2–1,3 Tage, 21–45 Ø 1,1 Tage (40 Prestiges in 46 Tagen); Wenig-Spieler ca. 3 Tage je Prestige (123 Tage). Segen: viel 325/Tag, wenig 77/Tag.
- Pass in der Sim: Viel-Spieler Stufe 20,8 an Tag 12 (Ziel 25) – beim nächsten Pass die XP nachziehen.
- Aus den Live-Daten (05.–09.12.): Quest-Truhen sind die größte Quelle (25 % Segen, 39 % Karten; Sim rechnet viel weniger). Prestige 10–19 Median 31 h (6 Meldungen).
- Beobachten: Kain Lv. 10 (15 Segen/h, braucht nur Abel Lv. 1), Isaak Lv. 10 (bis ×4,6).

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
