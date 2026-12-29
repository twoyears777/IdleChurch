# 3D-Baukasten für Ministries (ab 29.12.2026, Wunsch Lukas: „richtig schöne detaillierte 3d grafiken“, selbst gebaut, ohne Canva)

Gebäude, Nachtlichter und Kartenhintergründe entstehen als 3D-Modell in Blender (Python-Modul `bpy`) und werden im Look des Spiels
gezeichnet: kräftige Farben, dunkelbraune Kontur, überall gleich dick. **Kein Teil des Spiels**, steht nicht in `dateien.json`.

| Datei | Inhalt |
|---|---|
| `bau.py` | Grundformen und Materialien (Holz, Metall, Glas, Leuchten, Laub …) |
| `landschaft.py` | Himmel, Wolken, Berge, Bäume, Gras für Kartenhintergründe im Freien |
| `zeichnen.py` | Kamera, Tageslicht, Konturen, Nachtbild |
| `garten.py`, `stream.py`, `flieger.py` | die Modelle: `gebaeude(1)`, `gebaeude(10)` = Ausbau ab Lv. 10, `hintergrund()` |
| `bauen.py` | rendert ein Bild: `python3 bauen.py <garten\|stream\|flieger> <gebaeude\|gebaeude-10\|hintergrund> <Zielordner> [Faktor] [Proben]` |
| `einsetzen.py` | Render → WebP in Spielgröße: `python3 einsetzen.py <Render-Ordner> <Zielordner>` |
| `fertig/<id>/` | fertige Bilder (`gebaeude`, `gebaeude-10`, `nacht`, `nacht-10` je 540 × 520, `hintergrund` 720 × 576), warten auf den Einbau |

- Einrichten: `pip install bpy numpy scipy pillow`. Entwurf: Faktor 1–2, 12–20 Proben. Endbild: Faktor 2, 64 Proben. Höchstens zwei Bilder gleichzeitig.
- `gebaeude` schreibt das Nachtbild gleich mit (nur die leuchtenden Teile, der Rest durchsichtig, wie die alten `nacht.webp`).
- Regeln: genau ein kleiner Gag pro Gebäude, kein Text im Bild, unten bündig. Kartenhintergrund: das Gebäude verdeckt die Mitte, Schönes gehört
  nach oben und an die Seiten; nicht dasselbe Gebäude von innen (Gewächshaus im Gewächshaus wirkte doppelt).
- Deckungsgleiche Flächen vermeiden (schwarze Flecken in der Kontur): Wände minimal versetzen.
- Einbau: Schritte in `js/inhalte/ministries/index.js`. Rahmen `assets/karten/ministry-sehrSelten.webp` und `ministry-ultraSelten.webp` fehlen noch
  (Kopie des Charakter-Rahmens reicht, in einer Probe-Kopie geprüft) und müssen in `KARTEN_RAHMEN` (`design/aussehen.js`).
