# Spielserver von DESERT (Cloudflare; das Projekt dort heißt weiter `wuestenrunde`, nicht umbenennen, sonst entsteht ein zweites)

`https://match.idlechurch.de`: Hier laufen die Räume für „Mit Freunden“ (Schalter `match`). Idle Church selbst liegt woanders (Cloudflare Pages) und redet nur mit diesem Server, siehe `server` und `seiten` in `js/inhalte/matchnetz.js` und `connect-src` in `index.html`.
Wer einen Einladungs-Link antippt (`/?raum=CODE`), spielt gleich hier im Browser mit, ohne Konto. Ohne `raum` leitet die Adresse zu idlechurch.de weiter.

- `worker.mjs`: Leitung (WebSocket), Uhr, Merken. Ein Raum = ein Durable Object. Was ein Raum tut, steht in `js/logik/matchraum.js`.
- `bauen.mjs`: stellt die Seite für Eingeladene nach `seite/` zusammen (nicht im Repo), ohne Kirche und ohne Datenbank-Zugang. Bricht ab, wenn noch ein Schlüssel drin wäre.
- `wartung.mjs`: liest den Schalter „DESERT, Wartung“ (`matchwartung`) aus der Datenbank, höchstens alle 15 s.
- `wrangler.jsonc`: Einstellungen für Cloudflare, auch die Adresse (`custom_domain`, legt Cloudflare selbst an).

## Hier starten
```bash
cd server/match && npx wrangler dev --port 8799 --local
```
Hier fragt der Server die echten Schalter ab (nur lesend). Eigene Datenbank zum Prüfen der Wartung: `--var DATENBANK:http://127.0.0.1:8798`.
Nach Änderungen am Spiel neu starten (die Seite wird nur beim Start gebaut). Prüfläufe: `werkzeuge/match/netz/LIES-MICH.md`.

## Veröffentlichen
Projekt `wuestenrunde` in Lukas' Cloudflare (eingerichtet 27.12.2026): Repo `IdleChurch`, Path `server/match`, Zweig `main`, Deploy-Befehl `npx wrangler deploy`. Jeder Push auf `main` baut den Server neu, auch ein reiner Doku-Push.

**Update ohne Abbruch (ab 1.30.0):** Laufende Räume rechnen mit dem alten Stand weiter und wechseln nach ihrer Runde selbst, im Wartebereich spätestens nach 45 s. Die Handys sind dabei rund eine halbe Sekunde weg. Muss etwas sofort raus, auch mitten in der Runde: in `wrangler.jsonc` `"mode": "immediate"`, danach zurückstellen. Hier geprüft mit `wrangler dev` und dem Zufallstest `update`; live beobachtet beim Aufspielen von 1.30.1 (29.12.2026, eigener Testraum: Update nach 38 s, Runde lief bis zum Ergebnis). Die volle Frist von einer Stunde ist nicht ausgereizt worden (laut Cloudflare „best effort“). **Beim Push von 1.30.0 selbst laufen noch Räume ohne diese Technik: vorher prüfen, ob gespielt wird.**

**Wartung:** Schalter „DESERT, Wartung“ im Admin-Panel auf „An“. Nach spätestens einer Minute startet nichts mehr, nach 5 Minuten ist die letzte Runde vorbei. Danach wieder auf „Aus“.

Handy und Server müssen gleich rechnen: `VERSION` in `js/logik/matchpost.js` ist eine Prüfsumme über alle gemeinsamen Dateien (`werkzeuge/match/version.mjs`, schreibt `npm run dateien`). Ändern sich die Regeln, sehen offene Handys „Es gibt eine neue Version“. Texte und Aussehen zählen nicht mit.

Abschalten: Schalter `match` auf „aus“ (Knopf weg). Ganz weg: im Worker unter **Settings** löschen.

## Kosten und Daten
- Der Raum rechnet nur, solange gespielt wird. Ist keiner mehr da, steht die Uhr still; nach spätestens 20 Minuten Warten ist er zu und alles gelöscht. Runden ohne Zuschauer enden nach 20 s.
- Gemerkt werden nur Name, Figur, Platz-Schlüssel und das letzte Ergebnis, solange es den Raum gibt. Keine Protokolle (`observability` aus).
- **Nachsehen** (ab 1.30.0): je Raum im Wartebereich alle 45 s eine Anfrage an ein neues Objekt (speichert nichts) und eine an die Datenbank (Schalter). Bei 20 Minuten Warten höchstens 27.
- **Speichern** (ab 1.29.0): der Raum schreibt höchstens alle 3 s und stellt den Wecker höchstens alle 5 min neu (`MERK_MS`, `WECKER_MS` in `worker.mjs`), sonst könnte ein einzelnes Handy das Tageskontingent leeren. Textnachrichten: höchstens 20 je Sekunde und Handy (`texteJeSek`), darüber fliegt es raus. Die Gästeseite hat eine CSP mit Prüfsumme und lässt sich nicht in fremde Seiten einbetten (`bauen.mjs`).
- **Bremse** (`bremse.mjs`, Grenzen in `wrangler.jsonc`): je Anschluss 10 neue Räume und 120 Verbindungen in der Minute, darüber Antwort 429. Zählt Cloudflare je Rechner im Rechenzentrum und nur ungefähr: Live geprüft 28.12.2026, über eine Verbindung war nach 11 Räumen Schluss, mit jedes Mal neuer Verbindung gingen 16 durch. Läuft auch im Gratis-Tarif.
- **Gratis-Tarif** (Stand 27.12.2026, aus Suchergebnissen, Cloudflares Seiten sind von hier gesperrt): 100.000 Anfragen und 13.000 GB-Sekunden am Tag, 20 Nachrichten vom Handy zählen als eine Anfrage. Ein Handy schickt in der Runde rund 15 Nachrichten je Sekunde, eine Runde zu viert kostet also etwa 230 Anfragen: gut 400 volle Runden am Tag. Danach geht „Mit Freunden“ bis 0 Uhr UTC nicht mehr, gegen Bots schon (rechnet das Handy selbst).
- **Bezahl-Tarif „Workers Paid“** (Frage Lukas 28.12.2026, nur rein hypothetisch; Zahlen aus Suchergebnissen zu Cloudflares Preisseiten): 5 $ im Monat je Cloudflare-Konto, nicht je Projekt. Drin sind für die Räume 1 Mio. Anfragen und 400.000 GB-Sekunden im Monat, darüber 0,15 $ je Mio. Anfragen und 12,50 $ je Mio. GB-Sekunden statt Abschaltung. Eigene Rechnung: rund 4.300 volle Runden sind drin, 1.000 weitere kosten etwa 15 Cent.
