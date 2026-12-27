# Prüfskripte fürs Match-Spiel (kein Spielcode, wird nirgends geladen)

Stand 27.12.2026. Bilder landen in `/tmp/match-pruefen` (anders: `AUS=<Ordner>` davor).

| Aufruf | Was es tut |
|---|---|
| `node schau.mjs quer\|hoch\|se\|pad\|kirche` | spielt mit echten Berührungen eine Runde im Browser, macht Bilder, meldet Fehler |
| `FIGUR=mose SAAT=5 node sieg.mjs quer` | ein guter Bot spielt für dich: Sieg-, Ende- und Pause-Bild, Rückweg zur Kirche |
| `AB=38 SAAT=20 node finale.mjs quer` | springt ans Ende einer Runde (AB = Sekunde) und macht alle 1,5 s ein Bild, alle vier spielen Bots; schreibt die Ansagen mit, `LUPE=6` zeigt den Knall beim Erledigen in Zeitlupe |
| `node karte.mjs 1,28.35,45` | die ganze Karte als ein Bild zu diesen Sekunden (Mauer heil, Einsturz, Sturm) |
| `node film.mjs [Szene …]` | nachgestellte Szenen Bild für Bild (Laufen, Drehen, Werfen, Zielring, Zielen, Leben, Wand, schnelles Wenden, Busch mit Auge, Munition, Jakob, Isaak, Brunnen; ohne Namen alle), zeigt sofort, ob eine Bewegung springt |
| `node leist.mjs && node leist-lauf.mjs quer` | Bildzeiten bei 4-fach gebremstem Prozessor |
| `node teuer.mjs quer` | welche Teile beim Zeichnen am meisten kosten |
| `node finger.mjs && node finger-lauf.mjs quer` | laufen und schießen gleichzeitig |
| `node stoerung.mjs [Name …]` | Drehen, Pause mit dem zweiten Finger, Laden hängt, Sieg vor dem Menü, Leertaste nach der Pause, Drückring, Hintergrund, Hänger, abgebrochene Berührung, schnelles Tippen, Verlassen, kaputter Speicher, fehlendes Modell, Grafikspeicher weg, kein WebGL, weniger Bewegung, Tastatur, Aussparung (meldet OK oder FEHLER) |
| `node menue.mjs` | alle Menüs auf neun Handygrößen: passt alles, Knöpfe mindestens 44 × 44, Schrift mindestens 11 (meldet OK oder FEHLER) |
| `node farben.mjs && python3 farben.py` (gleicher `AUS`-Ordner) | drei Szenen in echten Farben, in Grau und mit Rot-, Grün- und Blauschwäche, dazu gemessene Kontraste (Ziel: Kontur mindestens 3 : 1, Farbabstand möglichst 20, Ausnahmen in `assets/STIL.md`) |
| `node takt.mjs [Runden]` | Rechenzeit fürs Zeichnen und Rechnen, langsamste Bilder mit Zeitpunkt, Speicher-Müll je Bild, Speicher nach jeder Runde (allein laufen lassen) |
| `node versteck.mjs flieht\|busch\|steht\|bot` | lohnt sich reines Verstecken? |
| `node gleich-browser.mjs` (und mit `bun`) | gleiche Prüfsumme in Chrome- und iPhone-Rechenkern |

## Private Vorschau neu bauen
Vorschau (nur Lukas): https://claude.ai/artifact/Szq4uVARLwhSN774jUv6X8 – Stand 27.12.2026, mit der Karte „Jericho“, kleineren Figuren, Hecken mit Auge, ruhigerem Tempo, Munition unter den Leben, Jakob und Isaak und der großen Prüfung (Farben, Zielhilfe, Fehler, Balancing). Bilder und Modelle stecken dort in `vorrat.js`, weil WebGL sie im abgeschotteten Rahmen nicht von einer Adresse lesen darf.
1. `bun build js/match.js --outfile <Z>/match.js --target browser`, dann `node werkzeuge/match/pruefen/vorschau.mjs <Z>`.
2. Den Supabase-Schlüssel aus `<Z>/match.js` entfernen: `sed -i 's/"sb_publishable_[^"]*"/""/' <Z>/match.js`.
3. `node werkzeuge/match/pruefen/vor.mjs <Z>` testet sie abgeschottet. Eine 404 auf `version.json` ist harmlos.

## Gründliche Prüfung (Wunsch Lukas 27.12.2026): erledigt mit dem Umbau auf „Riesen“
- [x] Nach dem Ausscheiden: Die anderen spielen hinter dem Ende-Menü still zu Ende, keine Töne und Ansagen mehr.
- [x] „Weiter“ nach der Pause: Tipp-Ton und 3, 2, 1, erst dann läuft es weiter.
- [x] Spezialfähigkeit rückt aus Felsen und Kartenrand heraus; ein Bau kann niemanden in einen Felsen drücken.
- [x] Bots: hingen am Kartenrand und an Wasserwänden fest und standen am Anfang herum. Jetzt weichen sie aus und streifen umher (0,5 % der Zeit fest, im Sturm 0 %).
- [x] Manna hinter dem Sturmrand verweht.
- [x] Ansagen: immer nur eine, Wichtiges geht vor, Unwichtiges wartet höchstens 2 s.
- [x] Steht jemand unter einem Knopf, wird der Knopf durchsichtig.
- [x] Weniger Bewegung: kein Konfetti, kein Ruckeln, keine Übergänge. Tastatur-Fokus gesetzt, Esc hält an und macht weiter. Abstände bei der Aussparung quer und gedreht geprüft.
- [x] Drehen hält an, Hintergrund hält an, Hänger spult nicht vor, abgebrochene Berührung schießt nicht. Kleine Größenänderungen (Browserleiste) nehmen den Daumen nicht mehr weg.
- [x] Speicher kaputt oder voll: spielt trotzdem. Fehlt ein Bild, gibt es „Nochmal“; fehlt nur die Schrift, startet es trotzdem (vorher kam fälschlich „Bilder fehlen“).
- [x] Mittendrin gegangen zählt nach dem 3, 2, 1 als Runde ohne Sieg, die Bots werden dadurch nicht leichter.
- [ ] Echtes iPhone: Tempo, Drehung, Ränder, Klang (kann nur Lukas).

Nebenbei gefunden und behoben: Riesen verschwanden im Busch; der Stab von Mose war beim Angriff abgeschnitten. Für die Rangliste noch ansehen: Wer nur wegläuft, gewinnt nie, wird aber in gut der Hälfte der Runden Zweiter (`versteck.mjs flieht`).
