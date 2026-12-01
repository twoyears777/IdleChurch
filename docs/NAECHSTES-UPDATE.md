# Idle Church – Nächstes Update: 0.24.0

Live: 0.23.1 (01.12.2026, 13:00, `main` 4316507, version.json `0.23.1-1`; Balancing: Pass-XP, Simulation – Release-Plan `1OqUBmSPW3jDENFA1k5-lFFyUk9uyQJtnvDxyHacSrjA`). 0.24.0 von `main` aus bauen, Zweig `v0.24.0` beim Bauen, version.json dann `0.24.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.24.0“: `1jqw8Eyo0c_SewktM9NsjQM8bCt5xWVoroWtf0Kl9r60`.
Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`). Balancing: Sheet „Idle Church – Balancing“, Skill `werte-checken`. Feedback der Spieler: Skill `feedback-checken`.

Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.24.0
- **Prestige-Tempo** (Wunsch Lukas, 01.12.2026, Balancing-Chat): Viel-Spieler ca. 24 h pro Prestige – darf schwanken, soll aber auf Dauer bei ca. 24 h bleiben; das erste Prestige schon nach wenigen Stunden. Sim 0.23.1: erstes Prestige 17,7 h, danach Ø 10–14 h (wird schneller) → Plan mit Werten vorlegen, Go abwarten.
- **Weihnachts-Event „Stern über Bethlehem“** (Wunsch Lukas, 01.12.2026): eigener Event-Lauf (Sterne, 7 Event-Ministries, Quests, Geschenke-Schlitten, Adventskalender, Event-Rangliste) bis 25.12.2026 18:00, als wiederverwendbare Event-Vorlage; dazu Josef/Hirte/Gabriel, Offline 50 %, Weihnachts-Truhe 50 Segen, Weihnachtsbaum auf dem Marktplatz, Ranglisten-Belohnungen. Plan im Release-Plan-Doc 0.24.0, wartet auf Go und Texte von Lukas.
- **Prestige-Zeiten auswerten** (Plan F, Go Lukas): sobald echte Daten in Supabase sind, mit `npm run sim:prestige` vergleichen.

## Aus 0.23.0 (live 01.12.2026 12:38) offen / auf dem Gerät prüfen
- Release-Plan-Doc 0.23.0: `1qylSh7oXfnQZVJcD-Q9XXYhMvNu5aPeNfNSq1y8T-Os`. Supabase: Tabellen `idlechurch_prestige_zeiten`, `idlechurch_feedback` (beide schon vor dem Release angewendet).
- Pass: Symbol-Position (verdeckt rechts oben teils ein Ministry-Schild), Tempo- und Karten-Belohnungen, Ablauf nach 14 Tagen auf dem Gerät prüfen. Karten im Pass 1: siehe `docs/SPIELKONZEPT.md` → Pass.
- Feedback einmal echt senden und mit „Feedback checken“ lesen; Prestige-Zeiten nach dem ersten echten Prestige in Supabase prüfen.
- Balancing: alle Werte in `docs/BALANCING-PRUEFEN.md` geprüft (0.23.1). Offen: `npm run balancing -- export` kennt `js/inhalte/pass.js` noch nicht (Pass-Werte fehlen im Balancing-Sheet) – Vorschlag Claude, beim nächsten Update ergänzen.

## Aus 0.22.1 (Sicherheit, live 01.12.2026 11:47) offen
- Release-Plan-Doc 0.22.1: `1UpLLxWHaX6ypxEqkeI-0dr2QIM73tWFPUoSIDrvBLtY`. Server-Teil 1 + 2 angewendet.
- E-Mail-Login aus seit Hotfix 0.22.0-3 (`REGELN.emailLogin`, Server-Funktion `idlechurch_email_anmelden` gesperrt). Wieder an: Schalter true + `grant execute … to authenticated`.
- Lukas entscheidet: E-Mail-Provider in „manna“ abschalten? Prestige-Plausibilitätsprüfung für die Rangliste? Eigene Domain/eigenes Supabase-Projekt?
- CSP auf iPhone/Android noch nicht auf dem Gerät geprüft (nur Chromium).
- Beim Sheet-Schreiben: Bereich direkt vorher neu lesen (0.22.1 wurde eine frisch eingetragene Zeile überschrieben).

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
