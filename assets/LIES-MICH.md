# Bilder (Assets) für Idle Church

So setzt du ein Bild ein: Datei **mit genau diesem Namen** in den passenden Ordner legen – fertig.
Fehlt eine Datei, zeigt das Spiel automatisch den Platzhalter (Emoji oder Zeichnung).
Welche Datei an welchen Platz gehört, steht in `design/assets.js`.

## Für alle Bilder
- PNG oder WebP mit **transparentem Hintergrund** (kein Schwarz oder Weiß dahinter). Ab 0.7.0 sind die Bilder im Spiel WebP (kleiner, lädt schneller); der Dateiname in `design/assets.js` zählt.
- Nach neuen oder umbenannten Bildern `npm run dateien` ausführen (Liste für den Zwischenspeicher der App). Vergisst man es, lädt die App das Bild trotzdem, nur nicht vorab.
- Rundherum etwa 6 % Rand frei lassen
- Stil: handgezeichnet, Umrisse Dunkelbraun `#3a2a1e`
- Farben: Senfgelb `#f2c14e`, Salbeigrün `#8fb87a`, Terrakotta `#d9824f`, Altrosa `#c96f73`, Creme `#fffaf0`

## Plätze und Maße

| Platz | Datei | Maße |
|---|---|---|
| Leiste: Karten | `ui/leiste-karten.webp` ✅ | 192 × 192, WebP mit Transparenz (ab 0.14.0 Canva, Menü-Stil) |
| Leiste: Shop | `ui/leiste-shop.webp` ✅ | 192 × 192, WebP mit Transparenz (ab 0.14.0 Canva, Menü-Stil) |
| Leiste: Erfolge | `ui/leiste-erfolge.webp` ✅ | 192 × 192, WebP mit Transparenz (ab 0.14.0 Canva, Menü-Stil) |
| Leiste: Einstellungen | `ui/leiste-einstellungen.webp` ✅ | 192 × 192, WebP mit Transparenz (ab 0.14.0 Canva, Menü-Stil) |
| App-Symbol idlechurch.de (ab 1.9.0) | `icons/neu-180.png`, `neu-192.png`, `neu-512.png` ✅ | PNG ohne Transparenz, Kirche im Abendhimmel (Canva, Export-Design Seite 63); nur auf der neuen Adresse, alte Adresse behält `icons/icon-*.png` |
| Symbol: Segen (ab 0.10.0-5) | `ui/segen.webp` ✅ | 512 × 512, WebP mit Transparenz (Tropfen mit Funkel, Canva, ab 0.20.0 Menü-Icon-Stil); fehlt die Datei, erscheint ✨ |
| Symbol: Spenden (ab 0.11.0-2) | `ui/spenden.webp` ✅ | 512 × 512, WebP mit Transparenz (Münze mit Kreuz, Canva; ab 0.18.1 im Stil des Tempo-Knopfs: flaches Gold, dicke dunkelbraune Kontur); fehlt die Datei, erscheint 🪙 |
| Symbol: Pass „Die gute Rase“ (ab 0.23.0) | `ui/pass.webp` ✅ | 256 × 256, WebP mit Transparenz (Ticket mit Schleife, Canva, Menü-Icon-Stil); fehlt die Datei, erscheint 🎟️ |
| Banner Pass-Titel (ab 0.23.0) | `ui/pass-banner.webp` ✅ | 720 × 313, WebP mit Transparenz (leeres Band, Titel als Schrift darüber, Canva) |
| Pass-Belohnungsbahn (ab 0.26.0) | `ui/pass-feld.webp` ✅, `ui/pass-raute.webp` ✅, `ui/pass-schloss.webp` ✅, `ui/pass-haken.webp` ✅ | Feld 468 × 640, Raute 256 × 276, Schloss/Haken ≈ 256 hoch, WebP mit Transparenz (Canva, Menü-Icon-Stil); fehlt Feld/Raute, zeichnet CSS sie, sonst 🔒/✅ |
| Symbol: Minispiel-Idee (ab 1.43.0) | `ui/spielidee.webp` ✅ | 256 × 256, WebP mit Transparenz (Gamepad mit Glühbirne, selbst gezeichnet mit `werkzeuge/spielidee/symbol.mjs`, Menü-Icon-Stil); fehlt die Datei, erscheint 🎮 |
| Symbol: Feedback (ab 0.23.0) | `ui/feedback.webp` ✅ | 256 × 256, WebP mit Transparenz (Sprechblase mit Stift, Canva, Menü-Icon-Stil); fehlt die Datei, erscheint 💬 |
| Symbol: Prestige (ab 0.11.0-2) | `ui/prestige.webp` ✅ | 512 × 512, WebP mit Transparenz (Krone mit Kreuz, Canva, ab 0.20.0 Menü-Icon-Stil); fehlt die Datei, erscheint 🕊️ |
| Fortschrittsbalken (ab 0.22.0) | `ui/fortschritt-balken.webp` ✅ | 640 × 101, WebP mit Transparenz (leerer Holzrahmen mit Stern, Canva; Füllung per CSS); fehlt die Datei, zeichnet CSS den Balken |
| Ministry-Gebäude Lv. 10 (ab 0.22.0) | `ministries/<id>/gebaeude-10.webp` ✅ | 540 × 520 wie `gebaeude.webp` (ausgebaut, Canva); weitere Look-Stufen über `REGELN.ministryLook` |
| Symbol: Rangliste (ab 0.14.0) | `ui/rangliste.webp` ✅ | 256 × 256, WebP mit Transparenz (Medaille, Canva, Menü-Stil); fehlt die Datei, erscheint 🏅 |
| Symbol: Uhr (ab 0.14.0) | `ui/uhr.webp` ✅ | 256 × 256 (Sanduhr, Canva, Menü-Stil); sonst ⏳ |
| Symbol: Karte (ab 0.14.0) | `ui/karte.webp` ✅ | 256 × 256 (einzelne Karte, Canva, Menü-Stil); sonst 🃏 |
| Symbol: Level (ab 0.14.0) | `ui/level.webp` ✅ | 256 × 256 (Pfeil nach oben, Canva, Menü-Stil); sonst ⬆️ |
| Symbol: Zurücksetzen (ab 0.14.0) | `ui/zuruecksetzen.webp` ✅ | 256 × 256 (zwei Pfeile im Kreis, Canva, Menü-Stil); sonst 🔄 |
| Symbol: Bonus (ab 0.40.0) | `ui/bonus.webp` ✅ | 256 × 256, transparent (Taube mit goldenem Funkeln, Canva, Menü-Stil, Export-Design Seite 11); Prestige-Fenster „Aktueller Bonus“; sonst 🕊️ |
| Symbol: Malus (ab 0.40.0) | `ui/malus.webp` ✅ | 256 × 256, transparent (Gewitterwolke mit Blitz, Canva, Menü-Stil, Export-Design Seite 11); Prestige-Fenster „Aktueller Malus“; sonst ⛈️ |
| Ministry-Gebäude | `ministries/<id>/gebaeude.webp` ✅ (alle 13 aus Canva, ab 0.16.0 einheitlicher klarer Cartoon-Stil) | 540 × 520 (Breite × Höhe), Gebäude unten bündig, WebP mit Transparenz |
| Charakter-Figur | `mitarbeiter/<id>.webp` ✅ (alle 8 aus Canva) | 480 × 600, WebP **mit Transparenz** (freigestellt), Füße unten bündig. Steht auf der Karte vor dem Hintergrund seines Ministrys; steht ab 0.6.0-5 außerdem als ganze Figur neben ihrem Gebäude in der Spielwelt (Höhe `--figur-hoehe` in `design/thema.css`) |
| Charakter-Figur in der Spielwelt (ab 0.11.0-4) | `mitarbeiter/welt/<id>.webp` ✅ (alle 13 aus Canva, ab 0.17.0 im klaren Gebäude-Stil) | 320 × 400 (ab 0.40.3; 0.17.0–0.40.2: 960 × 1200, angezeigt werden höchstens ca. 77 px Höhe – die großen Dateien kosteten je 4,6 MB Arbeitsspeicher), WebP mit Transparenz, Füße unten bündig. Nur für die Spielwelt (neben dem Gebäude und im Charakter-Bereich); die Karte zeigt weiter die gemalte Figur. Fehlt die Datei, steht die gemalte Figur in der Spielwelt |
| Karten-Hintergrund pro Ministry | `ministries/<id>/hintergrund.webp` ✅ (alle 13 aus Canva) | 720 × 576, **ohne** Transparenz. Bildfenster der Ministry-Karte (Gebäude davor) und der Charakter-Karte (Figur davor); wird mittig zugeschnitten, Mitte unten ruhig lassen |
| Kartenrahmen Charakter, Gewöhnlich | `karten/charakter-gewoehnlich.webp` ✅ (aus Canva) | 756 × 1285, Ecken transparent, WebP |
| Kartenrahmen Charakter, Selten (ab 0.8.0-4) | `karten/charakter-selten.webp` ✅ (Rahmen „Gewöhnlich“ silberblau umgefärbt, Raute ◆ unten rechts) | 756 × 1285, Ecken transparent, WebP |
| Bildhintergrund seltener Karten ohne Ministry (Maria) | `karten/hintergrund-selten.webp` ✅ (aus Canva, Sternenhimmel) | 720 × 576 |
| Kartenrahmen Ministry, Gewöhnlich | `karten/ministry-gewoehnlich.webp` ✅ (vorerst Kopie des Charakter-Rahmens) | 756 × 1285, Ecken transparent, WebP |
| Kartenrahmen Ministry, Selten (ab 0.16.0) | `karten/ministry-selten.webp` ✅ (Kopie des seltenen Charakter-Rahmens) | 756 × 1285, Ecken transparent, WebP |
| Tempo-Knopf x2 (ab 0.17.0) | `ui/tempo.webp` ✅ (Canva, Menü-Stil) | 512 × 512, WebP mit Transparenz; unten rechts über der Leiste |
| Quest-Symbole (ab 0.19.0) | `ui/quest-stufen.webp`, `ui/quest-charakterLevel.webp`, `ui/quest-ministryLevel.webp`, `ui/quest-truhen.webp`, `ui/quest-karren.webp` ✅ (Canva, Menü-Stil) | 256 × 256, WebP mit Transparenz; im Quest-Panel (ab 0.19.1 oben mittig) (Segen und Spenden nutzen ihre normalen Symbole); fehlt eine Datei, erscheint ein Emoji |
| Sprechblase (ab 0.16.0) | `ui/sprechblase.webp` ✅ (Canva, Menü-Stil, Zipfel oben) | 480 × 260, WebP mit Transparenz; wird auf die Textgröße gestreckt |
| Spielwelt: Grundtextur (Wiese, ab 0.9.0-11, Cartoon-Stil ab 0.9.0-12) | `welt/wiese.webp` ✅ (aus Canva) | 768 × 768, **nahtlos kachelbar**, ohne Transparenz, Draufsicht; wird wiederholt (nie gestreckt), eine Kachel = 256 × 256 px auf dem Bildschirm (`--wiese-kachel` in `design/thema.css`) |
| Spielwelt: Weg-Textur (Sandweg, wird gekachelt) | `welt/weg.webp` ✅ (aus Canva) | 384 × 384, **nahtlos kachelbar**, ohne Transparenz, Draufsicht; ab 0.9.0-12 Cartoon-Kachel 768 × 768, wird auf 220 × 220 px pro Kachel gezeigt |
| Spielwelt: Wolke (ab 0.9.0-10 ausgeschaltet, `design/leben.js`) | `welt/wolke.png` (Datei gibt es nicht; Wolken sind aus; ab 0.60.0 steht der Pfad in `design/assets.js` auf `null` – mit Bild dort eintragen) | 240 × 120 |
| Spielwelt: Schmetterling (flattert am Rand) | `welt/schmetterling.png` (Datei gibt es nicht; das Spiel zeichnet den Ersatz; ab 0.60.0 Pfad in `design/assets.js` = `null`, mit Bild eintragen) | 120 × 96 |
| Truhe im Shop (`holz`, `korb`, `eisen`) | `truhen/<id>.webp` ✅ (aus Canva) | 400 × 320, WebP mit Transparenz, unten bündig |
| Erfolg: Symbol (`boni`, `charakter`, `ministry`, `rang`) | `erfolge/symbol-<id>.webp` ✅ (aus Canva) | 192 × 192, WebP mit Transparenz |
| Erfolg: Medaille (`holz`, `bronze`, `silber`, `gold`, `holo`) | `erfolge/medaille-<art>.webp` ✅ (aus Canva) | 192 × 192, runde Medaille, Mitte frei fürs Symbol, WebP mit Transparenz |
| Szenen in der Spielwelt (ab 0.27.0, `design/szenen.js`) | `szenen/baecker-koerper.webp` ✅ + `szenen/baecker-arm.webp` ✅ (gleiche Leinwand, Arm an der linken Schulter), `szenen/taube-sitzt.webp` ✅, `szenen/taube-fliegt.webp` ✅, `szenen/brot-koerbe.webp` ✅, `szenen/passant-auflauf.webp` ✅, `passant-kaffee.webp` ✅, `passant-stuehle.webp` ✅; ab 0.29.0 `passant-gitarre`, `-kinderwagen`, `-ballons`, `-hausmeister`, `-rollator`, `-pfarrer.webp` ✅ (Export-Design Seiten 85–87) | Bäcker 340 × 400, Tauben 160 × 120, Körbe 480 × 258, Passanten 300 × 400 (Füße unten); WebP mit Transparenz (Canva, Export-Design Seiten 78–81, ab 0.27.0-4 mit Stilvorlage = Spielwelt-Figur per `upload-asset-from-url`). Teile einer Figur immer auf derselben Leinwand; fehlt eine Datei, zeichnet `design/szenen.js` einen Ersatz |
| Deko zwischen den Ministries (ab 0.28.0, `design/deko.js` mit `anim`) | `deko/haus.webp` ✅ (Rauch), `bank.webp` ✅ (Taube pickt), `hochbeet.webp` ✅ (Gießen), `kind.webp` ✅ + `drachen.webp` ✅ (Drachen schaukelt), `fahrraeder.webp` ✅, `schaukasten.webp` ✅ | 240 × 210, 220 × 214, 250 × 263, 120 × 280, 100 × 262, 230 × 153, 130 × 165; WebP mit Transparenz (Canva, Export-Design Seiten 82–84, Stilvorlage Gebäude + Spielwelt-Figur) |
| Deko in der Spielwelt (ab 0.9.0-10) | `deko/<name>.webp` – beliebiger Name, eingetragen in `design/deko.js` | frei; WebP/PNG mit Transparenz, ca. 3× so groß wie angezeigt |
| Deko: Bäume (ab 0.13.0-2) | `deko/baum-1.webp` (rund) ✅, `baum-2.webp` (groß) ✅, `baum-3.webp` (schmal) ✅ – aus einem Canva-Bogen (Bild `MAHcSlJOPUU`, Export-Design Seite 19) | 249 × 330, 336 × 395, 140 × 342, freigestellt, unten bündig |
| Deko: Blumen (ab 0.13.0-3) | `deko/blumen-1.webp` (rot) ✅, `blumen-2` (gelb) ✅, `blumen-3` (blau-lila) ✅, `blumen-4` (rosa) ✅ – aus einem Canva-Bogen (Bild `MAHcSoLfARw`, Export-Design Seite 20) | ca. 97 × 109, freigestellt, unten bündig |

Ministry-ids: `bibel`, `orgel`, `jugendkreis`, `senioren`, `lobpreis`, `kinderkirche`, `kirchenchor`, `jugendgottesdienst`
Mitarbeiter-ids: `hanna`, `johann`, `jonas`, `gerda`, `mia`, `lena`, `martha`, `tim`; seltene Charaktere: `maria`, `david` (König David, ab 0.9.0-6), `daniel` (Daniel, ab 0.10.0-4)

## Kartenrahmen (ab 0.5.0)
Die Rahmen kommen aus Canva (Ordner „Idle Church – Karten“). Name, Level, Typ, Effekt und Nummer schreibt das Spiel selbst darauf.
Welche Kartenart und Seltenheit einen Bild-Rahmen hat, steht in `design/aussehen.js` → `KARTEN_RAHMEN`;
die Lage der Felder in `design/elemente-*.css` unter `.mit-rahmen`. Neue Seltenheit: Datei `karten/charakter-<stufe>.webp` mit gleichem Aufbau ablegen und die Stufe in `KARTEN_RAHMEN` eintragen.
Hinweis Spielwelt (ab 0.9.0-10): Statt eines großen, gestreckten Hintergrundbilds liegt eine Wiesen-Kachel (`welt/wiese.webp`) überall gleich scharf. Darauf kommen nach und nach einzelne Deko-Bilder (siehe unten „Grundtextur und Deko“).

## Weg (ab 0.6.0)
Den Weg berechnet das Spiel selbst (Kurve zwischen den Gebäuden). Die Fläche füllt es mit der Kachel `welt/weg.webp`.
Rand (krakelig), Schatten und Grasbüschel zeichnet das Spiel dazu. Farben in `design/aussehen.js` (`weg…`, `gras`), Breite, Kachelgröße und Grasabstand in `KARTE_MASSE`.
Eigene Textur: Datei ersetzen (quadratisch, nahtlos). Fehlt sie, ist der Weg einfarbig sandbeige.
Canva-Bild: Media-ID `MAHcOxLqbow` (1264 × 1264), fürs Spiel nahtlos gemacht und verkleinert.

## Kartenbilder (ab 0.6.0)
Im Bildfenster jeder Karte liegen zwei Ebenen übereinander: hinten `ministries/<id>/hintergrund.webp`, vorne das Gebäude (Ministry-Karte) bzw. die Figur `mitarbeiter/<id>.webp` (Charakter-Karte, vor dem Hintergrund ihres Ministrys). Jede Ebene lässt sich einzeln ersetzen.
Canva: Seiten „Karten-Hintergründe 0.6.0“ (8 × 1000 × 800 nebeneinander) und „Charaktere 0.6.0“ (8 × 800 × 1000, transparent) im Design „Idle Church – Ministry-Gebäude (Export)“. Reihenfolge: bibel, orgel, jugendkreis, senioren, lobpreis, kinderkirche, kirchenchor, jugendgottesdienst bzw. hanna, johann, jonas, gerda, mia, lena, martha, tim.

## Vorschaubilder der Sammlung (ab 1.17.2)
Die Kacheln der Karten-Sammlung laden kleine Kopien aus `assets/vorschau/…` (Ministry-Hintergrund und -Gebäude × 0,4, Charakter-Figur × 0,5, Karten-Hintergrund × 0,4), die Kartenansicht weiter die vollen Bilder. Die Kopien nie von Hand anlegen: nach neuen oder geänderten Kartenbildern `npm run vorschau`, danach `npm run dateien`. `npm test` meldet fehlende oder veraltete Kopien. Grund: iPhone-Abstürze (Charakter-Menü ≈ 72 MB entpackte Kartenbilder für 72-px-Kacheln, Messung Claude 21.12.2026).

## Ministry-Gebäude (ab 0.5.0)
Alle 8 Gebäude kommen aus Canva. Ab 0.11.0-3 im flachen Cartoon-Stil der Spielwelt (eine Generierung für alle 8, Bild `MAHcSF8MXjU`, Design `DAHcSLGx664`, Reihenfolge bibel, orgel, jugendkreis, senioren / lobpreis, kinderkirche, kirchenchor, jugendgottesdienst); vorher Aquarell mit feiner Tusche.
Arbeits-Design zum Exportieren: „Idle Church – Ministry-Gebäude (Export)“, eine Seite pro Ministry (1040 × 1040, transparent).
Ein eigenes Gebäude einsetzen: Datei `ministries/<id>/gebaeude.webp` ersetzen (540 × 520, transparent, Gebäude unten bündig, seitlich ca. 6 % Rand).

## Booster-Packs (ab 0.75.0)
`booster/<id>.webp` (id aus `js/inhalte/booster.js`), 383 × 720, WebP mit Transparenz, Pack ohne Rand. Die Riss-Linie liegt bei 9 % der Höhe (`ANIMATION.boosterRissProzent`, unter der gezackten Siegelkante). ✅ `booster/danke.webp` aus Canva (Aquarell, Stilvorlage Eisentruhe; Media-ID freigestellt `MAHdU26zFjQ`, Export-Design `DAHckpSpCPI` Seite 51 „Booster-Pack 0.75.0“).

## Truhen (ab 0.8.0)
Ein Bild pro Truhe im Shop: `truhen/<id>.webp` (id aus `js/inhalte/truhen.js`, z. B. `truhen/holz.webp`), 400 × 320, WebP mit Transparenz, Truhe unten bündig, seitlich ca. 6 % Rand.
✅ `truhen/holz.webp` (Holztruhe) und `truhen/korb.webp` (Kollekten-Korb, ab 0.8.0-2) aus Canva (0.8.0-3).
Canva: Seite „Truhen 0.8.0“ (2 × 1000 × 800 nebeneinander: holz, korb) im Design „Idle Church – Ministry-Gebäude (Export)“; Media-IDs freigestellt `MAHcPOjLHsQ` (Truhe), `MAHcPHsiLnY` (Korb).
✅ `truhen/eisen.webp` (Eisentruhe, ab 0.8.0-4) aus Canva im selben Stil, Seite „Eisentruhe 0.8.0-4“ (1000 × 800) im selben Design; Media-ID freigestellt `MAHcPD-9SHY`.
✅ `mitarbeiter/david.webp` (König David, ab 0.9.0-6) aus Canva im Stil der anderen Figuren, Seite „König David 0.9.0-6“ (960 × 1200) im Design „Idle Church – Ministry-Gebäude (Export)“; Media-IDs `MAHcRTBttQY` (Original), `MAHcRQkNT9c` (freigestellt). Ab 0.9.0-8 aus dem PNG-Export in voller Auflösung (960 × 1200, transparent) auf 480 × 600 gebracht, gleicher Bildausschnitt wie vorher.
✅ `mitarbeiter/daniel.webp` (Daniel, ab 0.10.0-4) aus Canva im Stil von König David (Aquarell mit feiner Tusche, Schriftrolle, kleiner Löwe): generiert mit David als Stil-Vorlage, Media-ID `MAHcR8nCXJ8`, Design „Daniel 0.10.0-4“ (`DAHcRxuJQ9I`), aus dem PNG-Export (1264 × 1264) freigestellt und auf 480 × 600 gebracht (Höhe wie David, Füße unten bündig).
Fehlt eine Datei, zeigt das Spiel eine gezeichnete Truhe bzw. einen gezeichneten Korb (`design/aussehen.js` → `TRUHE_HOLZ`, `KORB`, `TRUHE_EISEN`). Weitere Truhen (Eisen, Silber …) einfach mit ihrer id ablegen.

## Kommt später
Symbole für Spenden und Segen (stehen in Zahlen-Zeilen und brauchen dafür noch eine kleine Änderung in der Ansicht).

## Seltene Karten (ab 0.8.0-4)
- `mitarbeiter/maria.webp` (480 × 600, freigestellt): Maria aus Canva, Seite „Maria 0.8.0-4“ (960 × 1200) im Design „Idle Church – Ministry-Gebäude (Export)“, Media-ID freigestellt `MAHcPDh0GcM`. Steht auf ihrer Karte vor `karten/hintergrund-selten.webp` (Seite „Hintergrund Selten 0.8.0-4“, Media-ID `MAHcPM8YDTc`) und in der Spielwelt am Weganfang.
- Ab 0.9.0-8: Maria, Eisentruhe und Hintergrund kommen aus dem PNG-Export der Seiten 15–17 in voller Auflösung (vorher nur aus der 600-px-Vorschau), gleicher Bildausschnitt wie vorher. Weg dafür: Export-Link im eingebauten Browser auf Lukas' PC laden, in „Downloads“ speichern, von dort in die Sitzung holen.

## Grundtextur und Deko (ab 0.9.0-10)
- **Grundtextur:** `welt/wiese.webp`, nahtlose Wiesen-Kachel (768 × 768). Canva: Bild Media-ID `MAHcRrUOf5I` (1264 × 1264, mit dem Weg als Stilvorlage erzeugt), Design „Idle Church – Wiese“ (`DAHcRgX07Qc`); fürs Spiel nahtlos gemacht, Farbe Richtung Salbeigrün gezogen und verkleinert. Eigene Textur: Datei ersetzen (quadratisch, nahtlos).
- **Deko:** Die Welt startet ohne Deko. Neues Asset: Bild nach `assets/deko/` legen, in `design/deko.js` eine Zeile eintragen (Bild, Seite, Rand, Abstand von oben, Breite), `npm run dateien`. Es gibt keine gezeichneten Platzhalter mehr.
- Schmetterlinge bleiben, Wolken sind aus (`design/leben.js`). Das alte große Hintergrundbild `welt/hintergrund.webp` ist entfernt.

## Cartoon-Stil für Boden und Weg (ab 0.9.0-12, Wunsch Lukas, Vorbild: Aufbau wie bei Idle Miner Tycoon)
- **Wiese** `welt/wiese.webp`: flaches Grün (#5d9b56) mit einzelnen Grasbüscheln, Blümchen und Pünktchen. Canva-Bild `MAHcRkx97BI`, Export-Design `DAHcRvmgNpo`.
- **Sandweg** `welt/weg.webp`: flaches Sandbeige (#dec29e) mit einzelnen Kieseln. Canva-Bild `MAHcRvXGoEM`, Export-Design `DAHcRhrP9Zg`.
- Nahtlos gemacht, indem alle Motive, die an den Bildrand stoßen, entfernt wurden; die Fläche ist einfarbig, deshalb gibt es keine Kanten.
- Wegrand: klare dunkle Kontur `#5c4028` (`design/aussehen.js` → `ZEICHEN_FARBEN.wegRand`), ohne krakeligen Rand (`KARTE_MASSE.wegKrakelig`) und ohne gemalte Grasbüschel (`grasAbstand: 0`).
- Eigene Kacheln: Dateien ersetzen (quadratisch, nahtlos, flache Grundfarbe).


## Neu in 0.20.0 (Canva, vorläufig)
- `ui/tempo-uhr.webp` ist entfernt (Zifferblatt hinter dem Tempo-Knopf) · `ui/gratis.webp` optional, Datei gibt es nicht (ca. 240 × 96; fehlt sie, CSS-Banderole; ab 0.60.0 Pfad in `design/assets.js` = `null`, mit Bild eintragen)
- `truhen/bronze.webp`, `truhen/silber.webp` (neu) 400 × 320
- `mitarbeiter/{adam,jona,gideon,ester,elia}.webp` 480 × 600 · `mitarbeiter/welt/{…}.webp` 960 × 1200
- `karten/hintergrund-ultraSelten.webp` 720 × 576 (Lava) · `karten/charakter-ultraSelten.webp` 756 × 1285 ✅ (ab 0.26.0, Canva, Glut-Flammen)

## Neu in 0.21.0 (Canva, Export-Design Seiten 45–51)
| Platz | Datei | Maße |
|---|---|---|
| Tempo-Knopf (Vorspul-Pfeile, „×3“ als Text im Spiel; `ui/tempo-uhr.webp` entfernt) | `ui/tempo.webp` ✅ | 512 × 512 |
| Konto-Symbol (Login) | `ui/konto.webp` ✅ | 256 × 256 |
| Leiste Ministries / Charaktere (ersetzen `leiste-karten`) | `ui/leiste-ministries.webp`, `ui/leiste-charaktere.webp` ✅ | 192 × 192 |
| Eva, Stephanus (Karte, Aquarell) | `mitarbeiter/eva.webp`, `mitarbeiter/stephanus.webp` ✅ | 480 × 600 |
| Eva, Stephanus (Spielwelt, Cartoon) | `mitarbeiter/welt/eva.webp`, `mitarbeiter/welt/stephanus.webp` ✅ | 960 × 1200 |
| Marktplatz ab 0.21.1 ohne Boden: einzelne Teile (aus dem 0.21.0-Bild ausgeschnitten) | `welt/markt-stand-rot.webp` (343 × 337), `markt-stand-gruen.webp` (397 × 282), `markt-stand-gelb.webp` (327 × 359), `markt-brunnen.webp` (378 × 300) ✅ | Platz/Größe in `design/marktplatz.js` → `teile` |
| Deko Marktplatz | `deko/apfelbaum.webp` (384 × 450), `deko/fahne.webp` (307 × 540), `deko/kaefig.webp` (414 × 420) ✅ | |
| Dorfrand + Zäune (ab 0.30.0, `design/dorfrand.js`) | `deko/zaun.webp`, `hecke.webp`, `rosenbogen.webp`, `mauer.webp`, `teich.webp`, `heuballen.webp`, `pavillon.webp`, `picknick.webp` ✅ (je 300 px breit) – Canva Export-Design Seiten 88–91 | freigestellt, unten bündig |
| Deko Event-Welt Winterwonderland (ab 0.25.0) | `deko/tanne.webp` (120 × 160), `rentier.webp` (130 × 209), `marktbude.webp` (210 × 215), `schneezaun.webp` (160 × 98), `eislaufbahn.webp` (330 × 188) ✅ – Canva Export-Design Seiten 71–73, Plätze in `design/eventwelt.js` (px, ohne Überschneidung) | freigestellt, unten bündig |
| Vögel (Flügel oben / unten) | ab 0.33.0 `welt/voegel/<id>.webp` (alte `welt/vogel-1/2.webp` in 0.36.0 gelöscht) | 192 × 128 |

## Weihnachts-Event (ab 0.24.0)
Canva-Bilder `MAHcfGRF7ao`, `MAHcfEKfYNw`, `MAHcfJ3oyWg`, `MAHcfF0XUyQ`, `MAHcfK2guCg`, `MAHcfFdMc-A`, `MAHcfKm2DGk` (Export-Design Seiten 61–67), freigestellt mit `werkzeuge/ausschneiden.py`.
- Event-Bilder (nur im Event-Lauf, Event-Schalter `design/assets.js`): `events/weihnachten/welt/wiese.webp`, `weg.webp` (768 × 768, per `werkzeuge/schnee.py` aus den normalen Kacheln), `welt/karren.webp` (Schlitten 400 × 311), `ui/spenden.webp` (Stern 512 × 512)
- Symbole: `ui/stern.webp`, `ui/event.webp`, `ui/kalender.webp`, `ui/event-info.webp` (256 × 256), `truhen/geschenk.webp` (400 × 320)
- Deko: `deko/weihnachtsbaum.webp` (240 × 330, auch dauerhaft auf dem Marktplatz), `deko/krippe.webp` (450 × 400), `deko/laterne.webp` (90 × 330), `deko/schneemann.webp` (180 × 220); Plätze in `design/eventwelt.js`
- Charaktere: `mitarbeiter/{josef,hirte,gabriel}.webp` (480 × 600), `mitarbeiter/welt/{josef,hirte,gabriel}.webp` (960 × 1200)
- Truhe: `truhen/weihnachten.webp` (400 × 320)
- Lichterketten: `events/weihnachten/lichter/<ministry>-a.webp` und `-b.webp` (je Event-Ministry zwei Bilder, abwechselnd leuchtend; per `werkzeuge/lichterketten.py`, Größe wie `gebaeude.webp`)
- Kritzel-Kirche (ab 0.83.0): alle Bilder per Skript `python3 werkzeuge/kritzel/bauen.py` (ohne Canva): `events/kritzel/ministries/<bildVon>/gebaeude.webp` + `gebaeude-skizze.webp` (ungebaut), `events/kritzel/welt/`, `events/kritzel/ui/`, `deko/kritzel-*.webp` (2-Frame-Sprites), `mitarbeiter/kalle.webp` + `welt/kalle.webp`, `karten/eigen-kritzel.webp` (eigener Rahmen) + `karten/hintergrund-kalle.webp`.
- Dschungel-Kirche (ab 1.5.0): Canva-Bilder, freigestellt mit `python3 werkzeuge/dschungel.py <canva-ordner>`: `events/dschungel/ministries/<bildVon>/gebaeude.webp` (540 × 520) + Glühwürmchen-Lichter `events/dschungel/lichter/`, `events/dschungel/welt/` (Boden `wiese`, Weg, Jeep `karren` 400 × 311, `dickicht(-r).webp` 240 px breit vertikal nahtlos, `blaetterdach.webp` 160 px hoch horizontal nahtlos), `events/dschungel/ui/` (Bananen `stern`/`spenden`, Knopf `event`, Banner 720 × 360), `deko/dschungel-*.webp` (max. 420 px).
- Dirt-Kirche (ab 0.90.0): alle Bilder per Skript `python3 werkzeuge/block/bauen.py` (ohne Canva, fester Zufall). **Ein Texelraster: 1 Texel = 1 px im Spiel.** `events/block/ministries/<bildVon>/gebaeude.webp` + `gebaeude-skizze.webp` (Baustelle) je **512 × 492** (4 Bildpixel je Texel, angezeigt 128 px breit), `events/block/welt/wiese.webp` + `weg.webp` (256 × 256, 1 Pixel je Texel, im Spiel scharf vergrößert), `welt/karren.webp` (Lore auf Schienen, 384 px breit = 6 Bildpixel je Texel bei 64 px), `events/block/ui/` (stern 256, spenden 512, event 256, event-banner 720 × 360), `deko/block-*.webp` (3 Bildpixel je Texel; mit Bewegung 2-Bild-Sprite, sonst Einzelbild; Anzeigebreite steht in `design/eventwelt/block-masse.js`, erzeugt). Alle verlustfrei (WebP lossless).
- Event-UI: `ui/event-banner.webp`, `ui/platz-gold|silber|bronze|medaille.webp` (Rangliste), `ui/schneehaube.webp` (Schnee auf den Gebäuden)

## Neu in 0.32.0 (Canva, Export-Design Seiten 92–102)
- Charaktere Mose, Paulus, Salomo, Ruth, Josua: `mitarbeiter/<id>.webp` (480 × 600, Aquarell) und `mitarbeiter/welt/<id>.webp` (960 × 1200, Cartoon).
- Full-Art epischer Karten: `mitarbeiter/mose-fullart.webp`, `mitarbeiter/paulus-fullart.webp` (756 × 1285, randlos; Motiv/Gesicht bei y 131–733, darunter liegen Typ-Banner und Tabelle auf eigener Unterlage). Rahmen `karten/charakter-episch.webp` (756 × 1285, Gold mit violetten Steinen, Mitte transparent).
- Legendär (ab 0.53.0, Jesus): Full-Art `mitarbeiter/jesus-fullart.webp` (wie Episch), Rahmen `karten/charakter-legendaer.webp` (756 × 1285, Gold mit Rubinen, Mitte transparent), Effekt-Ebenen auf Schwarz (werden mit `screen`/`color-dodge` gemischt, keine Transparenz nötig): `karten/legendaer-kranz.webp` (quadratisch, Ornament-Kranz, innen hohl), `karten/legendaer-staub.webp` (Goldstaub, hochkant, oben/unten nahtlos), `karten/legendaer-holo.webp` (Holo-Folie). Goldtruhe `truhen/gold.webp` (400 × 320 wie Silber).
- Deko: `deko/dornbusch.webp` (300 × 257, ohne Flammen), `deko/dornbusch-flamme.webp` (180 × 263, flackert per CSS), `deko/manna.webp` (200 × 172), `deko/getreidefeld.webp` (420 × 207).
- UI: `ui/truhe-bestaetigung.webp` (780 × 1200, ab 0.40.3 verkleinert von 1200 × 1846; Holztafel mit Pergament; Hotfix 0.33.0-6: in Canva neu gezeichnet, Bild `MAHck6tPaAg`, Export-Design Seite 10), `ui/vogel-blase.webp` (960 × 454, Blase der Vögel ohne Zipfel, Innenfläche einfarbig – wird in 9 Teilen aufgezogen) und `ui/vogel-zipfel.webp` (90 × 54, in denselben Farben gezeichnet, nicht aus Canva); bis 1.39.2 hießen sie `trade-blase`/`trade-zipfel`.

## Ab 0.33.0
- `welt/voegel/<id>.webp` (36 Vogelarten – 12 heimische, ab 0.54.0 dazu ara, allfarblori, halsbandsittich, riesentukan, eisvogel; ab 0.63.0 dazu 13 weitere und 6 Event-Vögel (Weihnachten, mit Accessoire); ab 0.72.0 6 Party-Gäste für die 48h-Event-Maps (flamingo, pfau, rosakakadu, papageitaucher, kolibri, schneegans; Canva Export 2 Seiten 49–50, 3 Vögel pro Bild; ab 0.78.0 12 Nacht-/Dämmerungsvögel, Seiten 52–57, 2 pro Bild); 240 × 200, fliegend, Seitenansicht nach rechts, flacher Cartoon).
- `deko/schneemann-2.webp` (300 × 360), `schneemann-3.webp` (240 × 270), `schlitten.webp` (360 × 240), `iglu.webp` (420 × 300), `schneetanne.webp` (300 × 420), `schneehuegel.webp` (360 × 180): Winter-Deko fürs Event, unten bündig.
- `ui/pfeil.webp`, `ui/reroll.webp` (256 × 256, Menü-Stil), `ui/leiste-kante.webp` (1560 × 95, Zierleiste, läuft zweimal über die Breite).
- `vogelbuch/einband.webp` (480 × 641), `seite.webp` (720 × 1080, Papier), `deko-feder.webp`, `deko-lupe.webp`, `deko-siegel.webp` (Vogelkunde-Buch, ab 0.63.0, Aquarell/cozy).
- `erfolge/symbol-eventTop10.webp`, `symbol-prestige.webp`, `symbol-quests.webp`, `symbol-voegel.webp` (192 × 192, Aquarell).
- `icons/icon-180.png`, `icon-192.png`, `icon-512.png`: App-Icon (Kirche im Stil der Spielwelt, ohne Transparenz).
- Ab 0.57.0 (Kain, Abel, Isaak, Jakob): `mitarbeiter/{kain,abel,isaak,jakob}.webp` (480 × 600, Aquarell) und `mitarbeiter/welt/{…}.webp` (320 × 400, Cartoon); Full-Art `mitarbeiter/isaak-fullart.webp` (am Brunnen bei Nacht), `mitarbeiter/jakob-fullart.webp` (mit Schafen, Rahel am Brunnen im Hintergrund), 756 × 1285. Canva mit Stilvorlagen (David/Paulus/Mose), Export-Design „Idle Church – Export 2 (ab 0.33.0)“ Seiten 23–28; Media-IDs Karte `MAHdDdowYdU` (Kain+Abel), `MAHdDXRuw9I` (Isaak+Jakob), Welt `MAHdDahWEl4`, `MAHdDQypY6E`, Full-Art `MAHdDdEuctA` (Isaak), `MAHdDUDNBjM` (Jakob).
- Ab 0.62.0 (Aaron, Mirjam): `mitarbeiter/{aaron,mirjam}.webp` (480 × 600, Aquarell) und `mitarbeiter/welt/{aaron,mirjam}.webp` (320 × 400, Cartoon). Canva mit Stilvorlage Mose, Export-Design „Idle Church – Export 2 (ab 0.33.0)“ Seiten 29–30; Media-IDs Karte `MAHdJytBHRM`, Welt `MAHdJ7PosOU`. Export-Download aus der Cloud-Sitzung blockiert → PNGs hat Lukas hochgeladen, freigestellt mit scipy.
- Ab 0.70.0 Mose neu (Spieler-Meldung: sah aus wie Elia; Wunsch Lukas): weißer Bart ohne Kapuze, Gesetzestafeln (ohne Schrift), Hirtenstab, cremefarbenes Gewand mit blau-goldenem Mantel; Full-Art am Berg Sinai in der Abenddämmerung (ohne Dornbusch, ohne Lichtstrahlen). Dateien wie bisher (`mitarbeiter/mose.webp`, `welt/mose.webp`, `mose-fullart.webp`). Canva mit Stilvorlagen Aaron (Karte/Welt) und Jakob-Full-Art, Export-Design „Idle Church – Export 2“ Seiten 46–48; Media-IDs Karte `MAHdOt15YtM`, Welt `MAHdOqcJ_vc`, Full-Art `MAHdOmlb3Kw`. Export-Download (`export-download.canva.com`) klappt aus der Cloud-Sitzung, `media.canva.com` ist gesperrt. Freigestellt mit scipy (Weiß vom Rand her).
- Ab 1.0.0 (Jahwe, Heiliger Geist; legendär, ohne Gesicht, leuchtend; Canva): `mitarbeiter/{jahwe,geist}.webp` (480 × 600, Aquarell), `mitarbeiter/welt/{jahwe,geist}.webp` (320 × 400, Cartoon), Full-Art `mitarbeiter/{jahwe,geist}-fullart.webp` (756 × 1285, randlos wie Jesus). Dazu `ui/laden-dreieinigkeit.webp` (720 × 1280, Ladebildschirm) und `ui/profil-dreieinigkeit.webp` (480 × 600, Profil-Hintergrund), beide für das Mini-Event „Die Dreieinigkeit“.
- Ab 1.12.0 (Jüngerschaftsschule, Canva): `ministries/juengerschule/gebaeude.webp` (540 × 520), `hintergrund.webp` (720 × 576), `nacht.webp` (aus `werkzeuge/nachtlichter.py`), Full-Art `ministries/juengerschule/fullart.webp` (756 × 1285, Jesus mit Jüngern am See bei Nacht; erste Ministry-Full-Art, Rahmen `karten/ministry-episch.webp` = Kopie von `charakter-episch.webp`), Rätsel-Figur `ui/juenger.webp` (256 × 256, Cartoon-Brustbild). Export-Design `DAHeSKBHgqs` (Kopie Seite 63 aus Export 2) Seiten 2–4; Media-IDs `MAHeSOqjcIg` (Gebäude + Jünger), `MAHeSNLKZ4U` (Hintergrund), `MAHeSPjyJ5o` (Full-Art).
- Ab 1.24.0 (Weihnachtsaktion „Die Heilige Nacht“, eigene 3D-Modelle, kein Canva): `heiligenacht/*.webp` – `hintergrund` + `figur-*` (Krippe in Ebenen, 900 × 1125), `auftritt-*`, `paket-*`, `weiserN-klein`, `profil`, `ritt-*` (Minispiel; `ritt-kamelN` = 9 Laufbilder nebeneinander). Nie von Hand ändern: Modelle in `werkzeuge/heiligenacht/` (Blender als `bpy`), dann `export.py`.
- Ab 1.32.1 (Schalter `neueministries`, eigene 3D-Modelle aus `werkzeuge/ministries/`, kein Canva): `ministries/{gemeindegarten,livestream,missionsflieger}/` mit `gebaeude`, `gebaeude-10`, `nacht`, `nacht-10` (540 × 520) und `hintergrund` (720 × 576); `welt/flieger.webp` (400 × 332, Missionsflieger in der Luft, schaut nach rechts). Ministry-Rahmen für Sehr Selten und Ultra Selten = Rahmen-Datei der Charaktere (`design/assets.js → karte`), keine eigene Datei.

## HUD (ab 1.37.0)
`assets/hud/*.svg`: Fensterrahmen, Tafeln und Seil für Leisten und Quests. Nicht von Hand ändern, sondern mit `python3 werkzeuge/hud/bauen.py` neu erzeugen.
- Ab 1.41.0 (Rainbow-Karte „ICH BIN“): `ichbin/grund.webp` (Kartenbild ohne Linie) und `ichbin/bogen.webp` (Regenbogen, durchsichtig), selbst gerechnet mit `werkzeuge/ichbin/bild.py`, ohne Canva. Die drei Ströme zeichnet das Spiel live darüber.
