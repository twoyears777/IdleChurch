# Idle Church – Nächstes Update: 0.23.0

Live: 0.22.0-3 (Hotfix 01.12.2026, 11:40, `main` 7481e77). 0.23.0 von `main` aus bauen, Zweig `v0.23.0` beim Bauen, version.json dann `0.23.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.23.0“: `1qylSh7oXfnQZVJcD-Q9XXYhMvNu5aPeNfNSq1y8T-Os`.
Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`). Balancing: Sheet „Idle Church – Balancing“, Skill `werte-checken`.

Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Vorher: 0.22.1 Sicherheits-Update (gebaut, noch nicht live)
Zweig `v0.22.1`, version.json `0.22.1-2`, Release-Plan-Doc „Idle Church – Release-Plan 0.22.1“: `1UpLLxWHaX6ypxEqkeI-0dr2QIM73tWFPUoSIDrvBLtY`.
- Beim Release **zuerst** `werkzeuge/supabase-0.22.1-teil2.sql` als Migration `idlechurch_0221_sicherheit_teil2` anwenden (längere Login-Sperre, Passwort ≥ 8), dann Fast-Forward auf `main`. Server-Teil 1 ist seit 01.12.2026 aktiv.
- Hotfix 0.22.0-3 (live 01.12.2026, 11:40): E-Mail-Login aus (`REGELN.emailLogin`, Server-Funktion `idlechurch_email_anmelden` gesperrt). Wieder an: Schalter auf true + `grant execute … to authenticated`.
- Offen (Lukas entscheidet): E-Mail-Provider in „manna“ abschalten? Prestige-Plausibilitätsprüfung für die Rangliste? Eigene Domain/eigenes Supabase-Projekt?

## Wünsche für 0.23.0
- **Prestige-Zeiten tracken** (Wunsch Lukas, 01.12.2026, fürs Balancing): pro Prestige Echtzeit + aktive Spielzeit seit letztem Prestige (+ Prestige-Nr., Version, Datum) messen (`js/logik/`), an Supabase „manna“ schicken (neue Tabelle `idlechurch_prestige_zeiten`, nur per RPC wie Rangliste). Alle Spieler, ohne Spitzname „anonym“. Kein Hinweis im Spiel (Entscheidung Lukas). Auswertung: Balancing-Chat holt Daten ins Sheet „Idle Church – Prestige-Zeiten“ (Name · Prestige-Nr. · Echtzeit · aktive Zeit · Version · Datum). Rückwirkend gibt es keine Daten.

## Aus 0.22.0 offen / auf dem Gerät prüfen
- Neue-Karte-Animation bei Quest-Truhe, Korb, Prestige, Daniel/Abraham nur eingebaut, im Browser nur mit Silbertruhe getestet.
- Glanz beim Look-Wechsel (Lv. 10) in der Spielwelt nicht per Screenshot geprüft.
- Marktplatz nur mit 7 Plätzen geprüft; Brunnen berührt leicht den Apfelbaum, Ester bei 440 px knapp an einer Blume.
- Feste Animations-Zahlen in `js/ansicht/karten.js` (900/600 ms, Funken) gehören nach `ANIMATION` (aussehen.js).
- Event-Schalter: App-Icon/Manifest nicht umschaltbar; Event-Bilder würden auch bei aus mit in den Offline-Speicher.
- Ungenutzt: Toast-Code „Neue Karte!“ in meldung.js, `TEXTE.flug.neueKarte`.
- Balancing-Werte Lv. 10–30 in `docs/BALANCING-PRUEFEN.md` (Status offen) – prüft der Balancing-Chat.

## Aus 0.21.0 offen / auf dem Gerät prüfen
- E-Mail-Login: Supabase-Dashboard „manna“ → E-Mail-Vorlagen „Magic Link“/„Confirm signup“ um `{{ .Token }}` ergänzen, eigenes SMTP einrichten (sonst kommen keine Codes an). Name + Passwort läuft ohne.
- Entscheidung Lukas: „manna“ wird mit einer anderen App geteilt (gemeinsame Auth-Nutzer) – eigenes Supabase-Projekt für Idle Church?
- Ende-zu-Ende-Test Login vom iPhone (aus dem Container ist Supabase per HTTP nicht erreichbar).
- Fahnenspitze berührt AUTO-Knopf des ersten Ministrys (390 px) – auf Gerät prüfen.
- Unbenutzt: `KARTE_MASSE.charakterBereich`, `weganfangFrei` (aussehen.js), alte Spitzname-Texte in texte.js.

## Auf dem Gerät prüfen (aus 0.20.0)
- Kartenansicht lädt sofort (iPhone); Titel-Kontur Samsung A16 (Grenze Chrome 123 / Samsung Internet 27 = Annahme Claude); Titelschrift A14 (Browser-Version erfragen).
- Ultra-Selten-Rahmenbild fehlt (CSS-Ersatz); bei 360 px Wegrand unter AUTO; Tempo-Knopf kann Ertrag unten rechts verdecken.

## Offen / Später
- Chance auf seltene Karten im Prestige-Fenster anzeigen.
- Weitere Quest-Truhen (z. B. Eisentruhe).
- Quest-Leiste verdeckt beim Scrollen kurz das Gebäude darunter – bei Bedarf fragen.
- Update-Meldung verschwindet nach ca. 3 s – evtl. länger/mit Neuigkeiten.
- Filter „Aktuell live“: Charaktere ohne Ministry immer angezeigt (Annahme Claude) – bestätigen.
- Kartenrahmen im Spiel mit ausgefranstem Außenrand – Lukas fragen.
- Erfolg „Gesammelte Karten“ Stufen 25/50/75/100 (Vorschlag Claude) bestätigen; Zachäus +0,1/Level (Annahme Claude) bestätigen; AUTO ohne Charakter (Annahme Claude) bestätigen.
- Daniel Lv. 7 bringt pro Stunde so viel wie Lv. 6 (Vorschlag Claude: 3/55 min).
- „Chance auf“ im Shop zeigt keine seltenen Ministries – Lukas entscheidet.
- Spielwelt-Figuren aus 0.17.0 hochgerechnet/weich – nur auf Wunsch neu generieren.
- Kauf-Knöpfe am Ministry und Hinweise noch im alten Papier-Stil – angleichen?
- Simulation um Karten/Truhen/Charaktere/Karren/Tempo erweitern.
- Höhere Karten-Level, weitere Truhen/Seltenheiten, Sound, eigener Ministry-Kartenrahmen, weitere Deko.
- Offline-Grenze: Monetarisierungs-Planung sagt später 6 h (Kauf: 12 h).
- Test auf Lukas' iPhone: 0.18.x und 0.19.x.
- Alte Zweige `v0.7.0-parallel`, `v0.18.1` löscht Lukas in GitHub.
