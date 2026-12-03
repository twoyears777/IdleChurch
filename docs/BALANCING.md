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

## Ziele (Stand 01.12.2026)
- Prestige: Viel-Spieler ca. 24 h pro Prestige, darf schwanken, soll auf Dauer bei ca. 24 h bleiben (nicht schneller werden); erstes Prestige nach wenigen Stunden (Wunsch Lukas, 01.12.2026 – umsetzen in 0.24.0).
- Pass: Viel-Spieler Stufe 25 nach ca. 12 Tagen (Wunsch Lukas), Wenig-Spieler ca. Stufe 13–15 nach 14 Tagen (Vorschlag Claude).
- Takt: aktiv nie länger als ca. 2–3 min ohne sinnvollen Kauf (Vorschlag Claude).
- Nach Release: echte Prestige-Zeiten (Supabase `idlechurch_prestige_zeiten`) mit der Sim vergleichen, Spielertypen der Sim anpassen (Plan F, Go Lukas).

## Referenz: Event-Balancing (Urteil Lukas, 03.12.2026)
Lukas am 3. Event-Tag: „Das Event finde ich bisher sehr gut gebalanced.“ → Diese Werte nicht ohne Grund ändern und als Vorlage für künftige Events nehmen (gleiche Verhältnisse, Annahme Claude). Stand `js/inhalte/events/weihnachten-2026.js` wie in Commit 3d10f58 (0.25.0), 24 Tage Laufzeit:
- Plätze 1–7 (Kosten/Ertrag/Dauer) wie `plaetze.js`, AUTO fester Preis, **ohne** Kartenstärke-Kostenfaktor.
- Bauen fest: 0 / 8,3 Mio / 48 Mio / 270 Mio / 1,1 Mrd / 16 Mrd / 140 Mrd Sterne (Ministries kommen über die 24 Tage nach und nach; Event-Sim: viel Platz 7 an Tag 19).
- Schlitten alle 30 min = 20 min Ertrag (mind. 100); Quest-Truhe 15 min Ertrag (mind. 50); Quests: 50 Stufen, 30 min Sterne, 2 Schlitten, 1 Türchen.
- Kalender: Sterne 30–120 min Ertrag, Segen 3–10 (Tür 24: 50 + Gabriel), Nachholen 30 min Ertrag (mind. 200).
- Weihnachts-Truhe 50 Segen, 15 Karten, 40 % Event-Charakter (Hirte 60 / Josef 30 / Gabriel 10).
- Gilt nur für den bisherigen Verlauf (Tag 1–3); Rangliste und Belohnungen am Ende sind noch nicht erlebt.

## Live-Daten
Skill „Werte live checken“ (Supabase `idlechurch_nutzung_*`): echte Quellen/Senken je Währung, Bau-Zeiten, Sitzungen. Stand 02.12.2026 (2 Tage, 3–5 Spieler): Prestige ab dem 2. Durchlauf deutlich schneller als das Ziel (Platz 7 nach ca. 4 h), Segen-Quelle/Senke 1,05.

## Sheet
„Idle Church – Balancing“ `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` (Drive-Ordner „Idle Church – Release-Pläne“). Lukas trägt nur in Spalte C neue Werte ein und schreibt „Werte checken“. Nach jedem Release wird Spalte B („Wert im Spiel“) aus `main` aktualisiert.

## Regeln
- Zahlen, die andere Chats im Code ändern (CLAUDE.md Regel 12), stehen in `docs/BALANCING-PRUEFEN.md` (Status `offen`) – bei „Werte checken“ mitprüfen.
- Werte gehen nur über ein normales Update live (Zweig `vX.Y.Z`, `version.json`, „live“ von Lukas).
- Quelle nennen: „aus der Simulation“, „Vorschlag Claude“, „Wunsch Lukas“.
- Alte Spielstände müssen lesbar bleiben – Anzahl der Level/Einträge ändern ist kein Balancing-Wert, sondern ein Auftrag im Update-Auftrag.
