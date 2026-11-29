# Idle Church – Regeln für Claude

Idle-/Tycoon-Game mit moderner Kirche als Thema, Web-App fürs iPhone (Hochformat, Homebildschirm-App).
Live: https://twoyears777.github.io/IdleChurch/ (GitHub Pages aus `main`, Ordner `/`).
Ausführliche Arbeitsweise und alle Entscheidungen: Projekt-Dokument „claude/arbeitsweise.md“ im claude.ai-Projekt „Idle Game“.

## Zusammenarbeit mit Lukas
- Immer erst schreiben, was du machen willst, bevor du etwas startest.
- Neue Funktionen erst planen und auf Lukas' Go warten. Bei offenen Fragen kurz nachfragen (gern mit Auswahl-Knöpfen).
- Bei Vorschlägen/Annahmen immer sagen, woher sie kommen (z. B. „mein Vorschlag“, „aus der Simulation“).
- Alles auf Deutsch.

## Ablauf pro Update
1. Eigener Zweig pro Version (z. B. `v0.2.0`). Nie direkt auf `main`.
2. Bauen, `npm test` (alle Tests grün), im iPhone-Format (390 px) im Browser prüfen.
3. Bei Balancing-Änderungen `npm run sim` und Zeiten berichten.
4. `version.json` hochzählen – sonst holt sich die Homebildschirm-App das Update nicht. Nach neuen/umbenannten Dateien `npm run dateien` (Liste für den Zwischenspeicher, ein Test prüft sie).
5. Release-Plan in Google Drive pflegen: Ordner „Idle Church – Release-Pläne“, ein Dokument pro Version „Idle Church – Release-Plan X.Y.Z“ (Abschnitte mit UMSETZUNG / GEPRÜFT / OFFEN, Stand mit Datum).
6. Vorschau für Lukas schicken. Erst bei „veröffentlichen“ / „live“ den Zweig per Fast-Forward auf `main` bringen.

## Architektur (strikt getrennt – Tests in tests/trennung.test.mjs prüfen das)
- `js/logik/` – nur Rechnen und Regeln. Kein HTML, keine Texte, keine Farben.
- `js/inhalte/` – reine Daten: `ministries/*.js` (eine Datei pro Ministry: Name + Karte), `plaetze.js` (Kosten/Ertrag/Dauer pro Platz 1–7), `mitarbeiter/*.js` (eine Datei pro Charakter), `regeln.js` (u. a. Karten pro Level, Prestige-Karten, Bonus-Karten-Chance), `truhen.js` (Truhen im Shop, ab 0.8.0), `texte.js` (ALLE sichtbaren Texte).
- Ab 0.8.0: Karten-Level steigen mit gesammelten Karten (`js/logik/karten.js`), nicht mehr mit Segen. Segen kauft Truhen (`js/logik/truhen.js`).
- Ab 0.9.0: Segen nach Zeit für Charaktere mit `zeitSegen` (König David) in `js/logik/zeitsegen.js`; Platz-Bonus über `platzFaktor` in `js/logik/formeln.js` (nicht im ×-Wert der Karte); Ausgleich der iOS-Lücke unter der Leiste in `js/system/bildschirm.js`; Deko der Spielwelt in `design/deko.js`.
- Ab 0.10.0: Daniel bringt Karten nach Zeit (`zeitKarten`, ebenfalls `js/logik/zeitsegen.js`, Karten über `zufallsKartenAusAllen` in `js/logik/karten.js`); Sortieren/Zuklappen der Kartenübersicht in `js/logik/sammlung.js` (localStorage `idlechurch_ansicht`); Schriften in `design/schriften/` (Lilita One + Nunito, `--schrift` / `--schrift-titel` in `thema.css`); Segen-Symbol `assets/ui/segen.webp`.
- Ab 0.11.0: Prestige über `prestigeFortschritt` in `js/logik/spiel.js` (Stufe des letzten Platzes ≥ `prestigeAbStufe`); Symbole `assets/ui/spenden.webp` und `prestige.webp`, Beträge mit Symbol über `betragSetzen` in `js/ansicht/format.js`; Cartoon-Figuren der Spielwelt in `assets/mitarbeiter/welt/` (Karten behalten die gemalten Figuren); Menü-Stil für Shop und alle Fenster (`--menue-*` in `thema.css`, `SHOP_AUSSEHEN` in `aussehen.js`).
- Ab 0.12.0: Rangliste und Einstellungen. Profil (Spitzname, anonyme Kennung) in `js/logik/profil.js` (localStorage `idlechurch_profil`), Server-Anbindung in `js/system/rangliste.js` (Supabase-Projekt „manna“, Tabelle `idlechurch_rangliste`, nur per RPC); Fenster `rangliste`/`einstellungen` in `js/ansicht/karten.js`; Rangliste-Knopf über `SYMBOLE.rangliste`.
- Ab 0.13.0: Level-Rahmen hinter der Karte (Bild auf `::before`, Farbfläche `::after` mit Bild als Maske, `--rahmen-bild` aus `rahmenAttr`); MAX-Vorschau `.max-schatten` im Stufen-Balken (`welt.js`); Deko-Bäume und -Blumen in `assets/deko/`, eingetragen in `design/deko.js` (Bild nimmt die eingetragene Breite).
- Ab 0.14.0: Menü-Symbole aus Canva (`assets/ui/leiste-*.webp`, `rangliste.webp`, `uhr.webp`, `karte.webp`, `level.webp`, `zuruecksetzen.webp`; Stil in `assets/STIL.md` Abschnitt 3); Ministries ohne Symbol (`MINISTRY_AUSSEHEN.symbol` leer), Ertrag/Geschwindigkeit ohne Symbol; Kopfzeile ohne Beschriftung.
- Ab 0.15.0: Bibel-Karren (`js/logik/karren.js`, `dauerhaft.karrenZuletzt/karrenOrt`, `.karren` in `welt.js`); Seltenheit `sehrSelten` (Abraham, bringt seltene Karten über `kartenSeltenheit` + `selteneKartenAusAllen`); Silbertruhe mit `sehrSelteneChance` (`truhenKarten`, `selteneKarte(…, stufe)`); Lazarus mit `stehtBei`/`ministryBonus` (`ministryBonusFaktor` in `spiel.js`, Figur `.figur-gast` in `welt.js`); Titel-Schatten über `--titel-schatten` (filter statt text-shadow, wegen Safari).
- Ab 0.16.0: 13 Ministries, nur 7 zum Start; Ministries mit `start: false` (Seniorennachmittag + 5 neue) kommen erst mit ihrer Karte in die Prestige-Auswahl (`verfuegbareMinistries` in `js/logik/plaetze.js`, `START_MINISTRIES`). Gesperrte gewöhnliche Karten und Mitarbeiter kommen über `nochZiehbareKarten` aus normalen Ziehungen, seltene Ministries über `selteneKarte`. Seltene Ministries ×`ministrySeltenFaktor` (regeln.js) auf Grundwert und jedes Level. Neuer Spielstand nur mit dem Mitarbeiter von Platz 1 (`startMitarbeiter`), Bauen gibt keinen Mitarbeiter mehr, AUTO ohne Mitarbeiter möglich. Animation „Neue Karte!“ (`.neu-karte`, `.toast-neu`), Münze im Ring (`.ring-muenze`), Sprechblase `.namens-blase` (`assets/ui/sprechblase.webp`) für Symbole oben ohne Fenster (`data-name`). Alle Ministry-Gebäude ab 0.16.0 im einheitlichen, klareren Cartoon-Stil.
- Ab 0.17.0: Tempo-Knopf x2 (`js/logik/tempo.js`, `REGELN.tempo*`, `dauerhaft.tempoStart`, Knopf `.tempo-knopf` in `rahmen.js`, Bild `assets/ui/tempo.webp`); `zeitVergeht(…, tempo)` bekommt den Faktor nur aus der Spielschleife, Nachholen (offline) ohne ×2. Die Spielschleife holt Lücken nach echter Uhrzeit nach (`REGELN.lueckeNachholenAbSek`, iOS meldet das Zurückkommen nicht immer). Prestige-Karten über `truhenKarten` mit `prestigeSelteneChance`/`prestigeSehrSelteneChance`. Spielwelt-Figuren ab 0.17.0 im klaren Gebäude-Stil, 960 × 1200.
- Ab 0.18.0: Begriff „Mitarbeiter“ nur noch intern (Code/Spielstand); sichtbar heißt es „Charakter“/„Gehört zu“. Charaktere der Ministries: Lv. 1 Spenden ×`mitarbeiterStartErtrag` (1,3), gerade Level ×2. Gewöhnliche Charaktere ohne Ministry (`GEWOEHNLICHE_CHARAKTERE`): Timotheus (`zeitSpenden`, `zeitSpendenAbholen` in `zeitsegen.js`) und Zachäus (`stehtBei` Krabbelgruppe). Werte auf allen Karten als Tabelle (`tabelle()` in `karten.js`, `.tcg-tabelle`), Ministry immer 4 Zeilen. Erfolg „Gesammelte Karten“ (`zaehlt: 'karten'`).
- Ab 0.19.0: Schwierigkeit pro Prestige. Beim Prestige bekommt jeder Platz einen Kostenfaktor = Kartenstärke seines Ministrys ^ `REGELN.kostenStaerkeHochzahl` (0,9): `kartenStaerke`/`kostenFaktoren` in `spiel.js`, `kostenFaktor` in `formeln.js`, gespeichert in `lauf.kosten`, angewendet in `aufPlatz` (`plaetze.js`) auf Bauen, Stufen und AUTO; fest für den ganzen Durchlauf, alte Durchläufe ohne Wert = 1. Balancing über viele Prestiges: `npm run sim:prestige` (`werkzeuge/prestige-simulation.mjs`).
- Ab 0.19.0: Quest mit Quest-Truhe (ab 0.19.1 oben in der Mitte unter der Kopfzeile, Breite `--quest-breite`). Quests und Truhe in `js/inhalte/quests.js` (im Wechsel), Logik in `js/logik/quests.js` (`lauf.quest`, wird bei Prestige neu gezogen; Reihenfolge `dauerhaft.questNr`). Ereignisse meldet `main.js` über `questZaehlen`, Segen/Spenden zählt `questPruefen` als Zuwachs. Panel in `rahmen.js` (`.quest`), Symbole `assets/ui/quest-*.webp` über `QUEST_SYMBOLE`.
- Ab 0.3.0: Die Sammlung hat mehr Ministries als Plätze. Bei jedem Prestige werden 7 zufällig gezogen und gemischt (`js/logik/plaetze.js`, `lauf.plaetze`).
- `design/` – Aussehen: `thema.css` (Variablen), `elemente.css`, `aussehen.js` (Symbole, Farben, Abstände), `gebaeude.js` (SVG), `assets.js` (Plätze der Bilder).
- `assets/` – Bilder von Lukas. Fester Dateiname pro Platz (siehe `assets/LIES-MICH.md`); fehlt eine Datei, zeigt das Spiel den Platzhalter. Stil ab 0.2.0: gemütlich, handgezeichnet.
- **Stil neuer Grafiken: immer nach `assets/STIL.md`** (Lukas, 29.11.2026). Spielwelt (Boden, Weg, Deko) = flacher Cartoon-Stil; Karten- und Objektbilder (Karten-Hintergründe, Figuren auf Karten, Rahmen, Truhen, Medaillen) = Aquarell mit feiner Tusche. Ab 0.11.0 sind Ministry-Gebäude und die Figuren in der Spielwelt Cartoon-Stil.
- `js/ansicht/` – setzt nur zusammen, keine eigenen Texte/Farben/Werte.
- `js/main.js`, `js/system/update.js`, `sw.js` – Start, Spielschleife, Updates. Ab 0.7.0: Zwischenspeicher pro Version (`idlechurch-<version>`, Dateien aus `dateien.json`), nur `version.json` geht immer ins Netz.
- Offene Fenster werden ab 0.7.0 nicht mehr per innerHTML neu gebaut, sondern abgeglichen (`js/ansicht/abgleich.js`), damit Bilder nicht neu laden.

## Technik-Hinweise
- Spielstand: localStorage in zwei Teilen (+ Sicherungskopie `idlechurch_sicherung` ab 0.7.0) – `idlechurch_lauf` (wird bei Prestige zurückgesetzt) und `idlechurch_dauerhaft` (Segen, Ministry-Karten, Mitarbeiter, gesammelte Karten `anzahl`, Prestige-Zähler). Alte Spielstände in `speicher.js` → `ergaenzen()` weiter lesbar halten.
- GitHub-Einstellungen (Pages, Repo anlegen) sind über die API aus der Sitzung gesperrt – Lukas macht das in Safari.
