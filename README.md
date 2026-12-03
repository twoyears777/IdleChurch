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
- **Spenden**: bringen die Ministries, damit kauft man Stufen, baut und automatisiert Ministries. Symbol ab 0.11.0: Münze mit Kreuz (`assets/ui/spenden.webp`, über `SYMBOLE.spenden`).
- **Segen**: gibt es für Boni, Prestige, Erfolge, aus dem Kollekten-Korb und von König David (ab 0.9.0, Segen nach Zeit); damit kauft man Truhen im Shop (ab 0.8.0). Symbol ab 0.10.0: goldener Tropfen (`assets/ui/segen.webp`, über `SYMBOLE.segen`).
- **Prestige** (ab 0.11.0): möglich, sobald das Ministry auf dem letzten Platz (Platz 7) Stufe 10 hat (`prestigeAbStufe` in `regeln.js`, `prestigeFortschritt` in `js/logik/spiel.js`); der Kontostand spielt keine Rolle mehr. Symbol: Krone mit Kreuz (`assets/ui/prestige.webp`).
- **Automatisieren** (ab 0.10.0): Der AUTO-Knopf steht immer neben dem gebauten Ministry, mit Preis, grau, solange die Spenden nicht reichen.

## Karten
- Ministry- und Charakter-Karten steigen ab 0.8.0 mit gesammelten Karten derselben Karte im Level (`js/inhalte/regeln.js` → `kartenFuerLevel`).
- Karten gibt es durch Prestige, Boni, Holz- und Eisentruhe und den stündlichen Kollekten-Korb.
- Seltene Karten (◆ Selten): Maria (alle Ministries stärker), König David (Segen nach Zeit) und ab 0.10.0 Daniel (gewöhnliche Karten nach Zeit, zufällig aus allen, `zeitKarten`). Sie kommen aus der Eisentruhe (5 % je Karte) und ab 0.9.0 mit 1 % je Karte aus dem Kollekten-Korb.
- Kartenübersicht (ab 0.10.0): nur Karten, die man besitzt; sortierbar nach Level, Seltenheit, Nummer (je Kategorie, Richtung umschaltbar), Kategorien auf-/zuklappbar (`js/logik/sammlung.js`).
- Ab 0.9.0 bekommt jedes Ministry einen Platz-Bonus: +25 % Spenden je Platz (Platz 7 ×2,5, `platzBonusProPlatz`).

## Spielwelt (ab 0.9.0)
- Drei Ebenen: Grundtextur (`assets/welt/wiese.webp`, gekachelt), Weg (`assets/welt/weg.webp`), Deko (Bilder in `assets/deko/`, Einträge in `design/deko.js`).
- Charakter-Bereich unter dem ersten Ministry (ab 0.10.0 ohne Markierung): David – Maria – Daniel, nur vorhandene Charaktere (`design/aussehen.js` → `charakterBereich.reihenfolge`).
- Spendenring (ab 0.10.0) innen als Torte, die mit dem Durchlauf mitläuft.
- Ab 0.11.0 sind auch die Ministry-Gebäude im flachen Cartoon-Stil. Die Charaktere gibt es doppelt: gemalt auf den Karten (`assets/mitarbeiter/<id>.webp`), als Cartoon-Figur in der Spielwelt (`assets/mitarbeiter/welt/<id>.webp`, `ASSETS.mitarbeiterWelt`).

## Menüs (ab 0.11.0)
- Shop und alle Fenster im gleichen Menü-Stil: Holzleiste als Kopf, Holzplanken, Farb-Panels mit dicker Kontur und hartem Schatten. Farben in `design/thema.css` (`--menue-*`), Shop-Farben pro Truhe in `design/aussehen.js` (`SHOP_AUSSEHEN`), Regeln in `design/elemente.css`.
- Stil neuer Grafiken: `assets/STIL.md` (Spielwelt flacher Cartoon-Stil, Karten und Objekte Aquarell mit feiner Tusche).

## Rangliste und Einstellungen (ab 0.12.0)
- Kopfzeile: Spenden | Prestige | Segen | Rangliste-Knopf (Bildplatz `assets/ui/rangliste.webp`, bis dahin 🏅).
- Rangliste zeigt nur Spitzname und Prestige (Top 50 + eigener Platz). Kein Login: anonyme Kennung + Geheimnis pro Gerät in `js/logik/profil.js` (localStorage `idlechurch_profil`, getrennt vom Spielstand).
- Server: Supabase-Projekt „manna“, Tabelle `idlechurch_rangliste`, nur über die Funktionen `idlechurch_eintragen` und `idlechurch_rangliste_lesen`; Anbindung in `js/system/rangliste.js`.
- Einstellungen (Knopf rechts in der unteren Leiste): nur dort wird der Spitzname eingestellt (2–16 Zeichen, `regeln.js`).

## Feinschliff (ab 0.13.0)
- Level-Rahmen der Karten liegt hinter der Karte und schaut ringsum hervor: Rahmenbild auf `::before` (`--rahmen-bild` aus `rahmenAttr` in `js/ansicht/karten.js`), Farbfläche auf `::after` mit dem Rahmenbild als Maske. Randbreite/Kontur: `--lr-ueber-gross`, `--lr-ueber-klein`, `--lr-kontur` in `design/thema.css`.
- MAX-Vorschau: grauer Schatten im Stufen-Balken bis dahin, wo ein MAX-Kauf reicht (`.max-schatten` in `js/ansicht/welt.js`, Farbe `--max-schatten`).
- Deko in der Spielwelt: Bäume (`assets/deko/baum-1…3.webp`) und Blumen (`assets/deko/blumen-1…5.webp`), Stellen in `design/deko.js`.

## Asset-Update (ab 0.14.0)
- Menü-Symbole aus Canva (Stil in `assets/STIL.md`, Abschnitt 3): untere Leiste `assets/ui/leiste-*.webp`, Rangliste-Knopf `ui/rangliste.webp`, dazu `ui/uhr.webp`, `ui/karte.webp`, `ui/level.webp`, `ui/zuruecksetzen.webp` (Plätze in `design/assets.js` → `ASSETS.symbole`, Einsatz über `SYMBOLE` in `design/aussehen.js`).
- Ministries haben kein Symbol mehr (nur der Name), Ertrag und Geschwindigkeit in den Kartendetails nur als Text.
- Kopfzeile nur mit Symbol und Zahl, ohne Beschriftung (`js/ansicht/rahmen.js`).

## Sehr Selten (ab 0.15.0)
- Bibel-Karren: einmal pro Stunde nach dem Einsammeln steht ein Karren auf dem Weg neben einem gebauten Ministry, Antippen = 2 Segen (`js/logik/karren.js`, Werte `karrenAbstandSek`/`karrenSegen` in `regeln.js`, Bild `assets/welt/karren.webp`).
- Neue Seltenheit „Sehr Selten“ (`sehrSelten`): violette Karte mit Regenbogen-Holo (`.selten-sehrSelten`, Rahmen `assets/karten/charakter-sehrSelten.webp`). Erste Karte: Abraham, bringt seltene Karten nach Zeit (`kartenSeltenheit` in `mitarbeiter/abraham.js`).
- Silbertruhe (80 Segen, 12 Karten, 3 % Sehr Selten, 12 % Selten je Karte) in `js/inhalte/truhen.js` (`sehrSelteneChance`).
- Lazarus (selten) steht beim Lobpreisgottesdienst (`stehtBei`) und verstärkt nur ihn (`ministryBonus`, `ministryBonusFaktor` in `js/logik/spiel.js`).
- Titel-Schrift mit Kontur: Schatten über `--titel-schatten` (filter: drop-shadow) statt text-shadow; Ministry-Schilder in Lilita One.

## Spielstand
Im localStorage:
- `idlechurch_lauf`: aktueller Durchlauf (Spenden, Stufen, Plätze), wird bei Prestige zurückgesetzt
- `idlechurch_dauerhaft`: Segen, Karten, Mitarbeiter, Prestige-Zähler, Erfolge, ab 0.9.0 auch die Countdowns von König David und (ab 0.10.0) Daniel und (ab 0.15.0) Abraham (`zeitSegen`), ab 0.15.0 der Bibel-Karren (`karrenZuletzt`, `karrenOrt`)
- `idlechurch_ansicht` (ab 0.10.0): Sortierung und Auf/Zu der Kartenübersicht, getrennt vom Spielstand
- `idlechurch_sicherung` (ab 0.7.0): Sicherungskopie, höchstens jede Minute. Ist ein Teil kaputt, wird sie beim Start genommen.

## Schriften (ab 0.10.0)
- Lilita One (Zahlen, Überschriften, Knöpfe) und Nunito (Text), beide SIL Open Font License, als WOFF in `design/schriften/` (offline, kein Google-Server). Welche Elemente die Titel-Schrift bekommen, steht am Ende von `design/elemente.css`.

## Tests und Werkzeuge
- `npm test` (Node 20+)
- `npm run sim` – Balancing-Simulation (Zeit bis zu jedem Platz und bis zum ersten Prestige)
- `npm run dateien` – schreibt `dateien.json` neu (nach neuen oder umbenannten Dateien; ein Test prüft das)
- `npm run geraete` – Geräte-Check (Schrift, Überlauf, Leiste in mehreren Handy-Größen; braucht Playwright)
- `npm run smoke` – Smoke-Test im Browser: ca. 30 s Spielzeit, keine Konsolenfehler, Kauf-Knopf klickbar (braucht Playwright; nicht in `npm test`)

## Homebildschirm-App und Updates
- `sw.js` (Service Worker, ab 0.7.0): hält alle Dateien einer Version in einem eigenen Zwischenspeicher, die App startet daraus sofort (auch offline). Nur `version.json` wird immer im Netz gefragt.
- `version.json`: **bei jedem Update die Versionsnummer erhöhen.** Ist sie neu, lädt der Service Worker die neue Version komplett herunter, erst dann lädt sich die App neu (Spielstand wird vorher gespeichert). So gibt es keine Mischung aus alten und neuen Dateien.
