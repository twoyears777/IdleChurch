# Spielserver von DESERT (Cloudflare; das Projekt dort heißt weiter `wuestenrunde`, nicht umbenennen, sonst entsteht ein zweites)

`https://match.idlechurch.de`: Hier laufen die Räume für „Mit Freunden“ (Schalter `match`). Idle Church selbst liegt woanders (Cloudflare Pages) und redet nur mit diesem Server, siehe `server` und `seiten` in `js/inhalte/matchnetz.js` und `connect-src` in `index.html`.
Wer einen Einladungs-Link antippt (`/?raum=CODE`), spielt gleich hier im Browser mit, ohne Konto. Ohne `raum` leitet die Adresse zu idlechurch.de weiter.

- `worker.mjs`: Leitung (WebSocket), Uhr, Merken. Ein Raum = ein Durable Object. Was ein Raum tut, steht in `js/logik/matchraum.js`.
- `bauen.mjs`: stellt die Seite für Eingeladene nach `seite/` zusammen (nicht im Repo), ohne Kirche und ohne Datenbank-Zugang. Bricht ab, wenn noch ein Schlüssel drin wäre.
- `wrangler.jsonc`: Einstellungen für Cloudflare, auch die Adresse (`custom_domain`, legt Cloudflare selbst an).

## Hier starten
```bash
cd server/match && npx wrangler dev --port 8799 --local
```
Nach Änderungen am Spiel neu starten (die Seite wird nur beim Start gebaut). Prüfläufe: `werkzeuge/match/netz/LIES-MICH.md`.

## Veröffentlichen
Projekt `wuestenrunde` in Lukas' Cloudflare (eingerichtet 27.12.2026): Repo `IdleChurch`, Path `server/match`, Zweig `main`, Deploy-Befehl `npx wrangler deploy`. **Jeder Push auf `main` baut den Server neu und bricht laufende Runden ab, auch ein reiner Doku-Push. Also nicht pushen, während gespielt wird.** Die Räume bleiben.

Handy und Server müssen gleich rechnen: `VERSION` in `js/logik/matchpost.js` ist eine Prüfsumme über alle gemeinsamen Dateien (`werkzeuge/match/version.mjs`, schreibt `npm run dateien`). Ändern sich die Regeln, sehen offene Handys „Es gibt eine neue Version“. Texte und Aussehen zählen nicht mit.

Abschalten: Schalter `match` auf „aus“ (Knopf weg). Ganz weg: im Worker unter **Settings** löschen.

## Kosten und Daten
- Der Raum rechnet nur, solange gespielt wird. Ist keiner mehr da, steht die Uhr still; nach spätestens 20 Minuten Warten ist er zu und alles gelöscht. Runden ohne Zuschauer enden nach 20 s.
- Gemerkt werden nur Name, Figur, Platz-Schlüssel und das letzte Ergebnis, solange es den Raum gibt. Keine Protokolle (`observability` aus).
- **Vor der Freigabe für alle:** Cloudflare in die Datenschutzerklärung, `/neu` gegen Dauerfeuer bremsen.
