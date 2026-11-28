# Bilder (Assets) für Idle Church

So setzt du ein Bild ein: Datei **mit genau diesem Namen** in den passenden Ordner legen – fertig.
Fehlt eine Datei, zeigt das Spiel automatisch den Platzhalter (Emoji oder Zeichnung).
Welche Datei an welchen Platz gehört, steht in `design/assets.js`.

## Für alle Bilder
- PNG mit **transparentem Hintergrund** (kein Schwarz oder Weiß dahinter)
- Rundherum etwa 6 % Rand frei lassen
- Stil: handgezeichnet, Umrisse Dunkelbraun `#3a2a1e`
- Farben: Senfgelb `#f2c14e`, Salbeigrün `#8fb87a`, Terrakotta `#d9824f`, Altrosa `#c96f73`, Creme `#fffaf0`

## Plätze und Maße

| Platz | Datei | Maße |
|---|---|---|
| Leiste: Karten | `ui/leiste-karten.png` ✅ | 192 × 192 |
| Leiste: Shop | `ui/leiste-shop.png` ✅ | 192 × 192 |
| Leiste: Erfolge | `ui/leiste-erfolge.png` ✅ | 192 × 192 |
| Leiste: Einstellungen | `ui/leiste-einstellungen.png` ✅ | 192 × 192 |
| Ministry-Symbol (Ring, Karte) | `ministries/<id>/symbol.png` | 192 × 192 |
| Ministry-Gebäude | `ministries/<id>/gebaeude.webp` ✅ (alle 8 aus Canva) | 540 × 520 (Breite × Höhe), Gebäude unten bündig, WebP mit Transparenz |
| Mitarbeiter-Porträt | `mitarbeiter/<id>.png` | 384 × 384 (auf Karten mit Rahmen füllt es das Bildfenster, ca. 668 × 572) |
| Kartenrahmen Charakter, Gewöhnlich | `karten/charakter-gewoehnlich.png` ✅ (aus Canva) | 756 × 1285, Ecken transparent |
| Spielwelt: Hintergrund | `welt/hintergrund.webp` ✅ (aus Canva) | 880 × 5820, **ohne** Transparenz (ganze Fläche), Mitte ruhig lassen |
| Spielwelt: Wolke (zieht oben vorbei) | `welt/wolke.png` | 240 × 120 |
| Spielwelt: Schmetterling (flattert am Rand) | `welt/schmetterling.png` | 120 × 96 |
| Erfolg: Symbol (`boni`, `charakter`, `ministry`, `rang`) | `erfolge/symbol-<id>.webp` ✅ (aus Canva) | 192 × 192, WebP mit Transparenz |
| Erfolg: Medaille (`holz`, `bronze`, `silber`, `gold`, `holo`) | `erfolge/medaille-<art>.webp` ✅ (aus Canva) | 192 × 192, runde Medaille, Mitte frei fürs Symbol, WebP mit Transparenz |
| Deko: runder Baum | `deko/baum-rund.png` | 180 × 210 |
| Deko: spitzer Baum | `deko/baum-spitz.png` | 180 × 222 |
| Deko: Busch | `deko/busch.png` | 180 × 120 |
| Deko: Blume | `deko/blume.png` | 150 × 150 |

Ministry-ids: `bibel`, `orgel`, `jugendkreis`, `senioren`, `lobpreis`, `kinderkirche`, `kirchenchor`, `jugendgottesdienst`
Mitarbeiter-ids: `hanna`, `johann`, `jonas`, `gerda`, `mia`, `lena`, `martha`, `tim`

## Kartenrahmen (ab 0.5.0)
Die Rahmen kommen aus Canva (Ordner „Idle Church – Karten“). Name, Level, Typ, Effekt und Nummer schreibt das Spiel selbst darauf.
Welche Kartenart und Seltenheit einen Bild-Rahmen hat, steht in `design/aussehen.js` → `KARTEN_RAHMEN`;
die Lage der Felder in `design/elemente.css` unter `.mit-rahmen`. Neue Seltenheit: Datei `karten/charakter-<stufe>.png` mit gleichem Aufbau ablegen und die Stufe in `KARTEN_RAHMEN` eintragen.
Hinweis Hintergrund: Die Spielwelt ist 390–440 px breit und bei 7 Plätzen 2.910 px hoch (doppelt so groß angelegt für scharfe Darstellung). Das Bild wird unten bündig eingepasst; bei 390 px fallen links und rechts je ca. 25 px weg. Canva-Design: „Idle Church – Hintergrund Spielwelt (880 × 5820)“ im Canva-Ordner „Idle Church – Karten“. Als WebP exportieren (oder JPG und umbenennen lassen).

## Ministry-Gebäude (ab 0.5.0)
Alle 8 Gebäude kommen aus Canva (Stil wie der Hintergrund der Spielwelt: Aquarell mit feiner Tusche).
Arbeits-Design zum Exportieren: „Idle Church – Ministry-Gebäude (Export)“, eine Seite pro Ministry (1040 × 1040, transparent).
Ein eigenes Gebäude einsetzen: Datei `ministries/<id>/gebaeude.webp` ersetzen (540 × 520, transparent, Gebäude unten bündig, seitlich ca. 6 % Rand).

## Kommt später
Symbole für Spenden und Segen (stehen in Zahlen-Zeilen und brauchen dafür noch eine kleine Änderung in der Ansicht).
