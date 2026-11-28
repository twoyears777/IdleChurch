# Idle Church

Idle-/Tycoon-Game mit moderner Kirche als Thema. Web-App fürs iPhone (Hochformat), lässt sich auf dem Homescreen installieren. Der Spielstand liegt auf dem Gerät.

## Aufbau (strikt getrennt, siehe CLAUDE.md)
- `js/inhalte/` – reine Daten: Ministries (eine Datei pro Ministry in `js/inhalte/ministries/`), Plätze, Mitarbeiter, Regeln, Erfolge und alle Texte (`texte.js`)
- `js/logik/` – Rechnen und Regeln
- `design/` – Aussehen (Farben, Symbole, Abstände, Bild-Plätze)
- `js/ansicht/` – setzt alles zusammen
- `assets/` – Bilder (Plätze und Maße in `assets/LIES-MICH.md`)

Neues Ministry: Datei in `js/inhalte/ministries/` anlegen, in `index.js` eintragen, einen Mitarbeiter in `js/inhalte/mitarbeiter/` anlegen, Aussehen in `design/aussehen.js`.

## Währungen
- **Spenden**: bringen die Ministries, damit kauft man Stufen, baut und automatisiert Ministries.
- **Segen**: gibt es für Boni, Prestige und Erfolge; damit steigen Ministry- und Charakter-Karten im Level.

## Spielstand
Im localStorage:
- `idlechurch_lauf`: aktueller Durchlauf (Spenden, Stufen, Plätze), wird bei Prestige zurückgesetzt
- `idlechurch_dauerhaft`: Segen, Karten, Mitarbeiter, Prestige-Zähler, Erfolge
- `idlechurch_sicherung` (ab 0.7.0): Sicherungskopie, höchstens jede Minute. Ist ein Teil kaputt, wird sie beim Start genommen.

## Tests und Werkzeuge
- `npm test` (Node 20+)
- `npm run sim` – Balancing-Simulation (Zeit bis zu jedem Platz und bis zum ersten Prestige)
- `npm run dateien` – schreibt `dateien.json` neu (nach neuen oder umbenannten Dateien; ein Test prüft das)

## Homebildschirm-App und Updates
- `sw.js` (Service Worker, ab 0.7.0): hält alle Dateien einer Version in einem eigenen Zwischenspeicher, die App startet daraus sofort (auch offline). Nur `version.json` wird immer im Netz gefragt.
- `version.json`: **bei jedem Update die Versionsnummer erhöhen.** Ist sie neu, lädt der Service Worker die neue Version komplett herunter, erst dann lädt sich die App neu (Spielstand wird vorher gespeichert). So gibt es keine Mischung aus alten und neuen Dateien.
