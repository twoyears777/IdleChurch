# Idle Church – Balancing (ab 0.22.0, neu aufgebaut 1.8.0)

Einstieg für jeden Chat, der sich um Balancing/Economy kümmert. Ablauf „Werte checken“: `.claude/skills/werte-checken/SKILL.md`.
Aufbau ab 1.8.0 (Wunsch Lukas 17.12.2026: „Kontrolle, Überblick, Struktur“; Methode wie in großen Studios, Vorschlag Claude):
**Ziele zuerst → eine Leitwährung → Budget je Seltenheit → Quellen/Senken-Bilanz → automatische Leitplanken → Stand je Version → Live gegen Simulation.**

## 1. Kontroll-Schleife (bei jeder Zahl-Änderung)
1. Zahl ändern (Sheet „Werte checken“ oder im Update) → Zeile in `docs/BALANCING-PRUEFEN.md` (Regel 12).
2. `npm run balancing:check` (ca. 15 min; `-- --schnell` zum Ausprobieren): rechnet die Prestige-Sim für **viel / wenig / profi**, prüft 17 Kennzahlen gegen ihre Zielbänder (`werkzeuge/balancing-ziele.mjs`), zeigt die Änderung zum letzten Stand und speichert `docs/balancing-stand/<version>.json`. **ROT = nicht releasen, ohne dass Lukas es weiß.**
3. Nach dem Release (eine Woche Daten): Skill „Werte live checken“ → Live gegen Sim (Abschnitt 6). Weicht Live > 30 % ab: Sim-Spieler nachschärfen, nicht blind Zahlen drehen.
4. Ziele (Abschnitt 2) ändert nur Lukas. Bänder mit Quelle „Vorschlag Claude“ dürfen nach Rücksprache nachgezogen werden.

## 2. Ziele (Zielkurven mit Band)
Quelle der Bänder und genaue Pfade: `werkzeuge/balancing-ziele.mjs`. Stand 1.8.0 aus der Simulation (`docs/balancing-stand/1.8.0.json`).
| Kennzahl | Ziel | Band | Quelle |
|---|---|---|---|
| Viel: erstes Prestige | wenige Stunden | 2–10 h | Wunsch Lukas 01.12. |
| Viel: Prestige 11–40 | 20–26 h, auf Dauer nicht schneller | 20–26 h | Wunsch Lukas 17.12.2026 (vorher ca. 24 h, Band 18–30 h) |
| Wenig: Prestige 11–40 | 2–4 Tage | 48–96 h | Vorschlag Claude |
| Profi: Prestige 11–40 | höchstens doppelt so schnell wie das Ziel | 12–30 h (11–20: bis 40 h) | Vorschlag Claude |
| Viel: Pass Stufe 25 | nach ca. 12 Tagen | Tag 10 < 25, Tag 12 ≥ 24 | Wunsch Lukas |
| Wenig: Pass an Tag 14 | Stufe 13–15 | 12–16 | Vorschlag Claude |
| Segen pro Tag | stabil | viel 300–520, wenig 60–120 | Vorschlag Claude (Stand ±30 %) |
| Kartenlevel | stetiger Fortschritt | viel Ministry Ø Lv. 7–11 an Tag 14, 10–14 an Tag 30; Charaktere Ø 4,5–8 an Tag 30 | Vorschlag Claude (Stand) |
| Takt aktiv | nie länger als 2–3 min ohne sinnvollen Kauf | (Sim zeigt „Takt“, nicht im Check) | Vorschlag Claude |
| Koop | extreme Vielspieler ca. 4 h | `npm run sim:koop` | Wunsch Lukas |

**Spielertypen der Sim** (Annahme Claude): *viel* = 16 × 10 min (7–22 Uhr), kauft Eisentruhen; *wenig* = 3 × 5 min; *profi* (ab 1.8.0) = wie viel, dazu je Woche 4 Epische + 2 Silbertruhen aus Event-/Koop-Ranglisten, kauft Gold/Silber statt Eisen, nutzt Jesus, Jahwe, Geist (`PROFI_EPISCH=8 PROFI_SILBER=3` = Spitzenspieler).

## 3. Leitwährung: Segen (Wechselkurse)
Jede Belohnung in Segen umrechnen, dann in **Viel-Spieler-Tage** (≈ 400 Segen/Tag, Sim 1.8.0). Kurse aus `js/inhalte/truhen.js` (Vorschlag Claude, Spenden-Anteil der Truhen nicht mitgerechnet):
| Gut | ≈ Segen | Herleitung |
|---|---|---|
| gewöhnliche Karte | 3 | Eisentruhe 30 Segen / 10 Karten |
| Karte aus Silber (mit Seltenen) | 7 | 100 Segen / 15 Karten |
| epische Karte | 1.000 | Silber-Garantie: jede 10. Silbertruhe |
| legendäre Karte | 11.000 | Gold-Garantie: 10 × (100 Segen + 1 Epische) |
| Silbertruhe | 100 | Preis |

Beispiele: Event-Platz 1 (300 Segen + 3 Epische) ≈ **3.300 Segen ≈ 8 Viel-Tage**; Koop-Woche Platz 1 (3 Silber + 1 Epische + 250) ≈ 1.550 ≈ 4 Tage; Code `jugendkreis` 100 ≈ ¼ Tag.
**Regel (Vorschlag Claude):** jede neue Belohnung mit „≈ X Segen ≈ Y Viel-Tage“ in `BALANCING-PRUEFEN.md` eintragen.

## 4. Leistungs-Budget je Seltenheit (Charaktere)
Werte je Karte: `npm run karten-liste` (Lv. 1 / Lv. 30). Regel (Vorschlag Claude): Gaben derselben Art und Seltenheit liegen auf Lv. 30 höchstens ±30 % auseinander; höhere Seltenheit ≥ niedrigere. Neue Charaktere zuerst hier einordnen.
| Art der Gabe | Selten | Sehr selten | Ultra selten | Beobachten |
|---|---|---|---|---|
| Spenden aller Ministries (Lv. 30) | Maria ×3,8 | **Stephanus ×11,5** | – | Stephanus 3× über Maria, über allen Tempo-„alle“-Gaben |
| Tempo aller Ministries (Lv. 30) | Mirjam ×3,0 | Ester / Kalle ×3,9 | (Eva ×6,5 nur 25 min) | ok |
| Tempo eines Ministrys (Lv. 30) | Adam/Jona/Gideon ×5,35 | – | Elia ×7,8 | ok |
| Segen pro Stunde (Lv. 30) | David 13, **Kain 31** (braucht Abel) | Gabriel 24, Abel 15, Aaron 14 | – | Kain über allen Sehr Seltenen (Lukas 09.12.: vorerst so) |
Episch (Isaak, Jakob, Mose, Paulus) und Legendär (Jesus, Jahwe, Geist) haben eigene Mechaniken; geprüft nur über den Profi-Spieler. Gewöhnliche Mitarbeiter wirken nur auf ihr eigenes Ministry (Lv. 30 ×258 Spenden, ×27 Tempo) und zählen gedämpft (^0,75) in die Stufenkosten.

## 5. Karten & Kartenlevel
- Bedarf (`regeln.js`): Ministry Lv. 10 = 206 Karten, Lv. 30 ≈ 4.500; Charakter Lv. 10 = 206, Lv. 30 ≈ 2.250; Episch/Legendär Lv. 10 = 10, Lv. 20 = 30, Lv. 30 ≈ 60. Segen fürs Leveln: `kartenLevelSegen`.
- Seit 1.6.0 verteuert jedes Ministry-Kartenlevel die Stufen um 3 % (`kostenKartenLevelProLevel`), Charaktere zählen gedämpft (`kostenCharakterHochzahl` 0,75) → stärkere Karten machen **nicht** automatisch schneller (gewollt, hält das 24-h-Ziel). Ausnahme: Zeit-Gaben (Jesus-Wunder, Geist-Treffer, Offline) wirken an den Kosten vorbei.
- Seit 1.25.2 zusätzlich ein Faktor für die ganze Aufstellung (`kostenAufstellung`): Stärke = geometrisches Mittel der Charakter-Anteile aller Plätze, Faktor (Stärke / 6)^1,8, mindestens 1, höchstens 6. Normale Aufstellungen bleiben bei 1. Grund: starke Charaktere auf fast allen Plätzen machten Prestiges ab 30 viel zu schnell (Ziel Lukas: 16–26 h).
- Verlauf aus der Sim 1.8.0 (Ø Level):
| Spieler | Tag 7 | Tag 14 | Tag 30 | Ende (40 Prestiges) |
|---|---|---|---|---|
| viel – Ministry / Charakter | 6,7 / 3,7 | 8,8 / 4,7 | 11,7 / 6,1 | 12,9 / 6,6 (Tag 39) |
| wenig – Ministry / Charakter | 3,1 / 2,3 | 4,3 / 2,8 | 6,3 / 3,7 | 11,2 / 5,9 (Tag 114) |
| profi (4 Ep./Woche) | 5,5 / 2,6 | 7,2 / 3,6 | 9,9 / 5,6 | 13,5 / 8,1 (Tag 63), 4 Epische, 1,3 Legendäre |
→ Lv. 11–30 ist Langzeit-Inhalt (Monate), auch für Vielspieler. Epische erreichen Lv. 10 dagegen in wenigen Wochen.
- **Episch-Haushalt (Rückfrage an Lukas, 17.12.2026):** nur 4 epische Charaktere. Quellen: Event-Rangliste (Platz 1–3: 3/2/1, bei live 8–12 Teilnehmern ≈ ⅓ aller Spieler), Koop-Woche (Platz 1–3 je 1), Koop-Sieg (Danke-Pack ≈ 5 %), Silber (Garantie jede 10.), Pass 2 (Isaak), Paulus (0,5 %). Senke: Goldtruhe (1 Epische) → Legendäre. Vorschlag Claude: Ranglisten-Staffeln nach Anteil (Top 10 % / 30 %) statt fester Plätze, solange es wenige Spieler gibt.

## 6. Quellen/Senken-Bilanz
**Live, 7 Tage bis 17.12.2026** (alle Spieler, Supabase `idlechurch_nutzung_summen`):
- Segen: Quellen 37.500 (sonstiges 21 %, Quests 17 %, Karren 11 %, Pfarrer 11 %, Korb 8 %, Stufen 7 %, Erfolge 6 %, Prestige 4 %, Paulus 3 %, Rest 12 %) · Senken 33.000 (Truhen 86 %, Kartenlevel 10 %, Shop 4 %) · Verhältnis 1,13.
- Karten: Quellen 19.900 (Quests 34 %, Truhen 31 %, Korb 16 %, Prestige 9 %) · Senken 16.800 (Kartenlevel 98 %, Trades 2 %).
- „sonstiges“ waren v. a. Event-Ranglisten- und Koop-Belohnungen (kamen nach der Server-Antwort, außerhalb der gemessenen Aktion). **Ab 1.8.0 eigene Quellen** `eventrangliste`, `koop`, `koopwoche`. Koop-Zeit-Gaben auf der Koop-Seite (`js/koop.js`) bleiben ungemessen.
**Sim 1.8.0, Segen pro Tag:** viel 398 (Pfarrer 102, Karren 86, Korb 72, Quests 56) · wenig 88 · profi 447 (Paulus 92 kommt dazu). Ausgaben fast ganz für Truhen.

**Live gegen Sim (Prestige-Dauer, Median):**
| Prestige | Live (vor 1.6.0) | Sim viel 1.8.0 | Sim profi |
|---|---|---|---|
| 2–5 | 39 h (12 Meldungen) | 19 h | 1,7 Tage |
| 11–20 | 16 h (27) | 24 h | 1,5 Tage |
| 21–40 | 11 h (10) | 26 h | 1,3 Tage (8 Ep./Woche: 21 h) |
Echte Spieler sind nur 0,2–1 h je Prestige aktiv (Offline bis 130 % trägt sie) und ab Prestige 11 schneller als jeder Sim-Spieler. Teil-Erklärung: 1.6.0 (+20 % laut Sim) war noch nicht live; Legendäre. **Nach einer Woche 1.6.0 (ab 24.12.) erneut vergleichen**, dann Spielertypen nachschärfen (offline-lastiger Spieler).

## 7. Offen / beobachten
- Rückfragen in `BALANCING-PRUEFEN.md` (5, alle zum Episch-Haushalt und zur Koop-Messung).
- Stephanus ×11,5, Kain 31 Segen/h (Abschnitt 4), Offline-Deckel 130 % (Live-Tempo).
- Mit dem Band 20–26 h (17.12.2026) ist der Stand 1.8.0 bei Viel P. 21–30 knapp ROT (26,4 h, Sim rechnet ohne Epische). Entscheidung mit den 1.6.0-Live-Daten (ca. 15–20 Meldungen); Hebel dann `kostenKartenLevelProLevel` (`KARTEN_LEVEL=… npm run sim:prestige`).
- Nicht simuliert: Karten-Shop, Trades (live je 1–2 %, unkritisch), Event-Maps (eigene `event-simulation.mjs`), Kartenlevel echter Spieler (nur aus Spielständen = Kontodaten, Regel 9: nur gesammelt und nur nach Go Lukas).

## 8. Wo stehen die Werte? Werkzeuge
### Wo stehen die Werte?
Alle Spielwerte stehen in `js/inhalte/` (feste Regel: Logik rechnet nur damit, ein Test prüft die Trennung):
- `regeln.js` – globale Faktoren (Karten pro Level, Prestige, Tempo, Chancen, Level-Rahmen …)
- `plaetze.js` – Kosten, Ertrag, Dauer pro Platz 1–7 (`DAUER_FAKTOR`, `PLAETZE`)
- `ministries/*.js` – je Ministry Start-Faktoren und Level-Boni der Karte
- `mitarbeiter/*.js` – je Charakter Wirkung pro Level
- `truhen.js`, `quests.js`, `erfolge.js`
- `pass.js`, `kartenshop.js`, `trades.js` (Reiter „Pass & Shop“) und `events/*.js` (Reiter „Event“) – ab 0.33.0 im Werkzeug und im Sheet.
- Ab 0.33.0 (Auftrag Lukas: alles Balancing an einem Ort): Das Werkzeug liest **jede** Datei in `js/inhalte/` außer `texte.js` und `index.js`; neue Dateien kommen automatisch dazu, ein Test (`tests/balancing.test.mjs`) schlägt fehl, wenn eine fehlt.

### Werkzeuge
- `npm run balancing -- export [--json datei] [--tsv]` – alle Zahlen mit Pfad und Erklärung.
- `npm run balancing -- apply aenderungen.json [--probe]` – ändert genau die genannten Zahlen in den Inhalts-Dateien (Rest bleibt byteidentisch, Prüfung nach dem Schreiben). `--probe` = nur prüfen.
- `npm run sim` (ein Durchlauf, Spielertypen „viel“/„wenig“), `npm run sim:prestige` (viele Prestiges; ab 0.23.1 mit Quests, Pass-XP pro Quelle/Tag, Pass-Stufe nach Tag, Takt = aktive Sekunden pro Kauf und längste Lücke ohne Kauf; ab 0.33.0 Segen-Haushalt je Quelle/Tag mit Pfarrer, Erfolgen, Mose, Paulus, Ruth; 4. Angabe = gekaufte Truhe, z. B. `npm run sim:prestige -- 40 3 0 silber`). Nicht simuliert: Karten-Shop, Trades, Event.
- **Ab 1.5.2:** alle Simulationen rechnen mit den Schaltern, die auf dem Server an sind (`werkzeuge/live-schalter.mjs`: `charakterlevel30`, `gabenneu`, `dreieinigkeit`, `passbonus`, `multiplayer`; Stand 16.12.2026). Ältere Zahlen in dieser Datei sind mit den Voreinstellungen (alles Neue aus) gerechnet; nachrechnen mit `SCHALTER=aus npm run sim:prestige`. Legt Lukas einen Schalter um, die Liste dort nachziehen.
- **Ab 1.8.0:** `npm run balancing:check` (siehe 1.), `NUR=profi npm run sim:prestige`, `SIM_JSON=datei` (Kennzahlen als JSON); die Prestige-Sim zeigt die Kartenlevel nach Tag 7/14/30/60.

## Sheet
„Idle Church – Balancing“ `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` (Drive-Ordner „Idle Church – Release-Pläne“). Lukas trägt nur in Spalte C neue Werte ein und schreibt „Werte checken“. Nach jedem Release wird Spalte B („Wert im Spiel“) aus `main` aktualisiert.

## Regeln
- Zahlen, die andere Chats im Code ändern (CLAUDE.md Regel 12), stehen in `docs/BALANCING-PRUEFEN.md` (Status `offen`) – bei „Werte checken“ mitprüfen.
- Vor jedem Release mit geänderten Zahlen: `npm run balancing:check` (ROT nur mit Lukas' Wissen).
- Werte gehen nur über ein normales Update live (Zweig `vX.Y.Z`, `version.json`, „live“ von Lukas).
- Quelle nennen: „aus der Simulation“, „Vorschlag Claude“, „Wunsch Lukas“, „aus den Live-Daten“.
- Alte Spielstände müssen lesbar bleiben – Anzahl der Level/Einträge ändern ist kein Balancing-Wert, sondern ein Auftrag im Update-Auftrag.

## Verlauf (frühere Stände)
### Stand 0.33.0 (02.12.2026, gebaut, Go Lukas)
- `kostenStaerkeHochzahl` 1 (vorher 0,9): Viel-Spieler ab Prestige 6 ca. 23–24 h, ab 31 ca. 29–31 h (aus der Simulation).
- `ersterLaufKostenFaktor` 0,05 (neu): allererster Durchlauf kostet 5 % → erstes Prestige viel ca. 8,6 h statt 17 h (Sim; echte Spieler bisher schneller).
- Nach einer Woche Live-Daten (Skill „Werte live checken“) beide Werte nachprüfen.

### Stand 0.72.0 (09.12.2026, Prüfung aller offenen Zeilen + Simulation berichtigt)
- **Fehler in der Simulation behoben (0.73.0, Go Lukas):** Die vier Quest-Arten aus 0.68.0 (Pfarrer, Vögel, Tempo, Korb) wurden nie gezählt und blockierten alle Quest-Plätze (nur ca. 3 Quest-Truhen/Tag). Jetzt zählen sie, und der Sim-Spieler drückt den Tempo-Knopf (`OHNE_TEMPO=1` = ohne). Die Zahlen „Sim 0.72.0“ in `BALANCING-PRUEFEN.md` (46 / 123 Tage, 325 / 77 Segen) stammen noch aus der alten Rechnung.
- Aus der Simulation neu (`npm run sim:prestige`, 40 Prestiges, 3 Durchgänge, ca. 8 min): Viel-Spieler Prestige 2–5 Ø 18 h, 6–30 Ø 20–22 h, 31–45 Ø 23 h (40 Prestiges in 35 Tagen; ohne Tempo-Knopf 46 Tage); Wenig-Spieler ca. 2,6 Tage je Prestige (105 Tage). Segen: viel 389/Tag (Quests 55), wenig 89/Tag.
- Pass in der Sim neu: Viel-Spieler Stufe 25 an Tag 10 (Ziel Tag 12), Wenig-Spieler Stufe 14 an Tag 14 – passt, kein Handlungsbedarf (Quest-Truhen bringen jetzt 135 XP/Tag).
- Aus den Live-Daten (05.–09.12.): Quest-Truhen sind die größte Quelle (25 % Segen, 39 % Karten, ca. 16 je Spielstunde; Sim jetzt ca. 7 je Spielstunde, 14 % der Segen). Prestige 10–19 Median 31 h (6 Meldungen) – echte Spieler sind langsamer als der Sim-Viel-Spieler.
- Beobachten: Kain Lv. 10 (15 Segen/h, braucht nur Abel Lv. 1), Isaak Lv. 10 (bis ×4,6). Lukas 09.12.2026: vorerst nichts ändern.
