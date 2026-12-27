# Testseite „Wüstenrunde“ mit Freunden (Cloudflare)

Eigene Adresse, getrennt vom echten Spiel: `https://wuestenrunde.<Name>.workers.dev`. `idlechurch.de` und der Zweig `main` haben damit nichts zu tun. Im echten Spiel fehlt der Knopf „Mit Freunden“, solange in `index.html` kein `data-match-server` steht.

- `worker.mjs`: Leitung (WebSocket), Uhr, Merken. Ein Raum = ein Durable Object. Was ein Raum tut, steht in `js/logik/matchraum.js`.
- `bauen.mjs`: stellt die Handy-Seite nach `seite/` zusammen (nicht im Repo), ohne Kirche und ohne Datenbank-Zugang. Bricht ab, wenn noch ein Schlüssel drin wäre.
- `wrangler.jsonc`: Einstellungen für Cloudflare.

## Hier starten
```bash
cd server/match && npx wrangler dev --port 8799 --local
```
Nach Änderungen am Spiel neu starten (die Handy-Seite wird nur beim Start gebaut).

## Einrichten (einmalig, macht Lukas)
1. dash.cloudflare.com → **Workers & Pages** → **Create application** → Repo importieren → `IdleChurch`.
2. Name `wuestenrunde` (muss genau so heißen), unter den erweiterten Einstellungen **Path** `server/match`. Build-Befehl leer, Deploy-Befehl `npx wrangler deploy` lassen. Speichern.
3. Der erste Lauf baut `main`, dort gibt es den Ordner nicht: Er darf scheitern. Im Worker **Settings → Build → Branch control**: Zweig auf den Arbeitszweig stellen, dann unter den Builds den letzten noch einmal starten.
4. Jeder weitere Push auf diesen Zweig landet danach von selbst auf der Testseite. **Also nicht pushen, während gespielt wird:** Eine laufende Runde bricht dabei ab, und wer die Seite noch offen hat, bekommt „Es gibt eine neue Version“ (die Version ist eine Prüfsumme über den Code, `version.mjs`, schreibt `bauen.mjs`). Der Raum bleibt.

Abschalten: im Worker **Settings** ganz unten löschen.

## Kosten und Daten
- Der Raum rechnet nur, solange gespielt wird. Ist keiner mehr da, steht die Uhr still; nach spätestens 20 Minuten Warten ist er zu und alles gelöscht. Runden ohne Zuschauer enden nach 20 s.
- Gemerkt werden nur Name, Figur, Platz-Schlüssel und das letzte Ergebnis, solange es den Raum gibt. Keine Protokolle (`observability` aus).
- **Vor einem öffentlichen Start:** Cloudflare in die Datenschutzerklärung, `/neu` gegen Dauerfeuer bremsen.
