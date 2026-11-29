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
- **Segen**: gibt es für Boni, Prestige, Erfolge, aus dem Kollekten-Korb und von König David (ab 0.9.0, Segen nach Zeit); damit kauft man Truhen im Shop (ab 0.8.0).

## Karten
- Ministry- und Charakter-Karten steigen ab 0.8.0 mit gesammelten Karten derselben Karte im Level (`js/inhalte/regeln.js` → `kartenFuerLevel`).
- Karten gibt es durch Prestige, Boni, Holz- und Eisentruhe und den stündlichen Kollekten-Korb.
- Seltene Karten (◆ Selten): Maria (alle Ministries stärker) und König David (Segen nach Zeit). Sie kommen aus der Eisentruhe (5 % je Karte) und ab 0.9.0 mit 1 % je Karte aus dem Kollekten-Korb.
- Ab 0.9.0 bekommt jedes Ministry einen Platz-Bonus: +25 % Spenden je Platz (Platz 7 ×2,5, `platzBonusProPlatz`).

## Spielwelt (ab 0.9.0)
- Drei Ebenen: Grundtextur (`assets/welt/wiese.webp`, gekachelt), Weg (`assets/welt/weg.webp`), Deko (Bilder in `assets/deko/`, Einträge in `design/deko.js`).
- Stil neuer Grafiken: `assets/STIL.md` (Spielwelt flacher Cartoon-Stil, Karten und Objekte Aquarell mit feiner Tusche).

## Spielstand
Im localStorage:
- `idlechurch_lauf`: aktueller Durchlauf (Spenden, Stufen, Plätze), wird bei Prestige zurückgesetzt
- `idlechurch_dauerhaft`: Segen, Karten, Mitarbeiter, Prestige-Zähler, Erfolge, ab 0.9.0 auch der Countdown von König David (`zeitSegen`)
- `idlechurch_sicherung` (ab 0.7.0): Sicherungskopie, höchstens jede Minute. Ist ein Teil kaputt, wird sie beim Start genommen.

## Tests und Werkzeuge
- `npm test` (Node 20+)
- `npm run sim` – Balancing-Simulation (Zeit bis zu jedem Platz und bis zum ersten Prestige)
- `npm run dateien` – schreibt `dateien.json` neu (nach neuen oder umbenannten Dateien; ein Test prüft das)

## Homebildschirm-App und Updates
- `sw.js` (Service Worker, ab 0.7.0): hält alle Dateien einer Version in einem eigenen Zwischenspeicher, die App startet daraus sofort (auch offline). Nur `version.json` wird immer im Netz gefragt.
- `version.json`: **bei jedem Update die Versionsnummer erhöhen.** Ist sie neu, lädt der Service Worker die neue Version komplett herunter, erst dann lädt sich die App neu (Spielstand wird vorher gespeichert). So gibt es keine Mischung aus alten und neuen Dateien.
