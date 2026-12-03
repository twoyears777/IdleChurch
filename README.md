# Idle Church

Idle-/Tycoon-Game mit moderner Kirche als Thema. Web-App fürs iPhone (Hochformat, installierbar auf dem Homebildschirm), Vanilla-JS ohne Build-Schritt. Der Spielstand liegt auf dem Gerät (localStorage), optional mit Konto und Rangliste über Supabase.

Live: https://twoyears777.github.io/IdleChurch/ (GitHub Pages aus `main`). Aktueller Versionsstand und Regeln für die Zusammenarbeit: `CLAUDE.md`.

## Aufbau (strikt getrennt, Test `tests/trennung.test.mjs`)
| Ordner | Inhalt |
|---|---|
| `js/logik/` | Rechnen und Regeln (kein HTML, keine Texte, keine Farben) |
| `js/inhalte/` | reine Daten: Ministries, Plätze, Mitarbeiter, Regeln, Truhen, Erfolge, Events … und alle sichtbaren Texte (`texte.js`, Teile in `texte/`) |
| `js/ansicht/` | baut aus Logik, Inhalten und Design die Oberfläche |
| `design/` | Aussehen: Farben, Schriften, Symbole, Bild-Pfade (`assets.js`), Deko, Szenen |
| `js/system/` | Verbindung nach außen: Service-Worker-Update, Konto, Rangliste, Nutzungsdaten, Vorladen |
| `assets/` | Bilder (Plätze und Maße: `assets/LIES-MICH.md`, Stil: `assets/STIL.md`) |
| `tests/` | Tests (Node), `werkzeuge/` Hilfsprogramme, `docs/` Dokumentation |

Neues Ministry: Datei in `js/inhalte/ministries/` anlegen und in `index.js` eintragen, Mitarbeiter in `js/inhalte/mitarbeiter/`, Aussehen in `design/aussehen.js`. Mehr dazu in `docs/ARCHITEKTUR.md`.

## Starten
Die App besteht nur aus statischen Dateien, sie braucht aber einen Webserver (ES-Module, Service Worker):

```
python3 -m http.server 8000      # oder: npx serve
```

Dann `http://localhost:8000/` öffnen (am besten im Handy-Format, 390 px breit).

## Skripte (`npm run …`, Node 20 oder neuer)
- `npm test` – alle Tests (`node --test tests/*.test.mjs`), Dateien nach Thema benannt; Zufall fest gesät über `saeen()` aus `tests/hilfen.mjs`.
- `npm run lint` – ESLint (im Spielcode nur Warnungen). CI führt Tests und Lint bei jedem Push aus (`.github/workflows/tests.yml`).
- `npm run sim` – Balancing-Simulation: Zeit bis zu jedem Platz und bis zum ersten Prestige.
- `npm run sim:prestige` – Simulation über viele Prestiges (optional `-- 40 3`: Prestiges, Durchgänge).
- `npm run balancing` – liest alle Spielwerte aus `js/inhalte/` (`export`) und ändert sie gezielt (`apply`), fürs Balancing-Sheet.
- `npm run dateien` – schreibt `dateien.json` (Dateiliste für den Offline-Speicher) neu; nach neuen oder umbenannten Dateien nötig, ein Test prüft es.
- `npm run geraete` – Geräte-Check in mehreren Handy-Größen (Schrift, Überlauf, untere Leiste).
- `npm run smoke` – Smoke-Test im Browser: ca. 30 s Spielzeit, keine Konsolenfehler, Kauf-Knopf klickbar (braucht Playwright; nicht in `npm test`).
- Ohne npm-Skript: `node werkzeuge/event-simulation.mjs` (Balancing des Event-Laufs).

## Werkzeug-Voraussetzungen
- `npm test`, `sim`, `sim:prestige`, `balancing`, `dateien`: nur Node 20+, keine Pakete.
- `npm run geraete`: [Playwright](https://playwright.dev/) mit Chromium (`npm i --no-save playwright && npx playwright install chromium`); fehlt es, bricht das Skript mit einem Hinweis ab.
- Python-Skripte für Bilder (`werkzeuge/ausschneiden.py`, `lichterketten.py`, `schnee.py`): Python 3 mit Pillow (`PIL`) und numpy; `ausschneiden.py` zusätzlich scipy. Installation: `pip install pillow numpy scipy`.
- `werkzeuge/sql/supabase-*.sql`: Migrationen für das Supabase-Projekt (einmal pro Version von Hand eingespielt, siehe `docs/ARBEITSWEISE.md`).

## Veröffentlichen
Bei jedem Update `version.json` hochzählen, sonst lädt die Homebildschirm-App die neue Version nicht (Service Worker `sw.js`, Ablauf in `docs/ARCHITEKTUR.md`). Release-Ablauf: `docs/ARBEITSWEISE.md`.

## Dokumentation (`docs/`)
- `ARCHITEKTUR.md` – wie der Code aufgebaut ist (nach Bereichen)
- `SPIELKONZEPT.md` – Spielregeln, Währungen, Karten, Prestige (maßgeblich für Zahlen)
- `BALANCING.md`, `BALANCING-PRUEFEN.md` – Balancing-Werkzeuge und Prüfliste
- `NAECHSTES-UPDATE.md` – nächste Version und Offen-Liste, `ARCHIV.md` – erledigte Versionen
- `ARBEITSWEISE.md`, `START-ABLAUF.md` – Ablauf pro Update, Docs-/Sheet-IDs
- `ZEITEN.md`, `MONETARISIERUNG.md` – Bauzeiten für Prognosen, Monetarisierungs-Planung
