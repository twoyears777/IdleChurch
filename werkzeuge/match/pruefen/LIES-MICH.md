# Prüfskripte fürs Match-Spiel (kein Spielcode, wird nirgends geladen)

Stand 27.12.2026. Bilder landen in `/tmp/match-pruefen` (anders: `AUS=<Ordner>` davor).

| Aufruf | Was es tut |
|---|---|
| `node schau.mjs quer\|hoch\|se\|pad\|kirche` | spielt mit echten Berührungen eine Runde im Browser, macht Bilder, meldet Fehler |
| `FIGUR=mose SAAT=5 node sieg.mjs quer` | ein guter Bot spielt für dich: Sieg-, Ende- und Pause-Bild, Rückweg zur Kirche |
| `node leist.mjs && node leist-lauf.mjs quer` | Bildzeiten bei 4-fach gebremstem Prozessor |
| `node teuer.mjs quer` | welche Teile beim Zeichnen am meisten kosten |
| `node finger.mjs && node finger-lauf.mjs quer` | laufen und schießen gleichzeitig |
| `node versteck.mjs flieht\|busch\|bot` | lohnt sich reines Verstecken? |
| `node gleich-browser.mjs` (und mit `bun`) | gleiche Prüfsumme in Chrome- und iPhone-Rechenkern |

## Private Vorschau neu bauen
Vorschau (nur Lukas): https://claude.ai/artifact/Szq4uVARLwhSN774jUv6X8 – Stand 26.12.2026, vor „Riesen“.
1. `bun build js/match.js --outfile <Z>/match.js --target browser`, dann `node werkzeuge/match/pruefen/vorschau.mjs <Z>`.
2. Den Supabase-Schlüssel aus `<Z>/match.js` entfernen: `sed -i 's/"sb_publishable_[^"]*"/""/' <Z>/match.js`.
3. `node werkzeuge/match/pruefen/vor.mjs <Z>` testet sie abgeschottet. Eine 404 auf `version.json` ist harmlos.

## Gründliche Prüfung (Wunsch Lukas 27.12.2026): angefangen, nichts behoben
Der Code ist einmal ganz gelesen. Diese Punkte sind **Verdacht, noch nicht nachgestellt**; erledigen zusammen mit dem Umbau auf „Riesen“, danach erst die Rangliste:
- [ ] Nach dem Ausscheiden läuft die Runde hinter dem Ende-Menü weiter: Töne und „X schläft“-Ansagen darunter?
- [ ] „Weiter“ nach der Pause: kein Tipp-Ton, es geht ohne kurzen Countdown sofort los.
- [ ] Spezialfähigkeit kann in einem Felsen oder außerhalb der Karte landen und verpufft; Wasserwand auf einer Figur schiebt sie evtl. in einen Felsen.
- [ ] Bots: Festhängen an Felsen und Bauten, Verhalten im Sturm und im Busch.
- [ ] Manna außerhalb des Sturmkreises bleibt liegen.
- [ ] Ansagen überlagern sich (Ruhe, Kampf, Sturm, K.o., Spezial).
- [ ] Gegner liegen manchmal unter den rechten Knöpfen und sind schlecht zu sehen.
- [ ] Bewegung reduzieren: Konfetti und Ruckler; Tastatur-Fokus; Abstände bei der Aussparung.
- [ ] Drehen oder Größe ändern mitten in der Runde, App im Hintergrund, Berührung abgebrochen, lange Hänger.
- [ ] Lokaler Speicher kaputt, Bild fehlt oder offline, Speicherfreigabe beim Verlassen.
- [ ] Mitten in der Runde verlassen zählt nicht als Niederlage (für die Testversion egal, vor der Rangliste lösen).
- [ ] Echtes iPhone: Tempo, Drehung, Ränder, Klang.
