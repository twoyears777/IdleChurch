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
| Ministry-Gebäude | `ministries/<id>/gebaeude.png` | 540 × 520 (Breite × Höhe), Gebäude unten bündig |
| Mitarbeiter-Porträt | `mitarbeiter/<id>.png` | 384 × 384 |
| Deko: runder Baum | `deko/baum-rund.png` | 180 × 210 |
| Deko: spitzer Baum | `deko/baum-spitz.png` | 180 × 222 |
| Deko: Busch | `deko/busch.png` | 180 × 120 |
| Deko: Blume | `deko/blume.png` | 150 × 150 |

Ministry-ids: `bibel`, `orgel`, `jugendkreis`, `senioren`, `lobpreis`, `kinderkirche`, `kirchenchor`, `jugendgottesdienst`
Mitarbeiter-ids: `hanna`, `johann`, `jonas`, `gerda`, `mia`, `lena`, `martha`, `tim`

## Kommt später
Symbole für Spenden und Segen (stehen in Zahlen-Zeilen und brauchen dafür noch eine kleine Änderung in der Ansicht).
