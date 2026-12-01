# Idle Church – Nächstes Update: 0.22.0

Live: 0.21.1 (Hotfix Marktplatz, 01.12.2026, 10:22, `main` 268488d, version.json `0.21.1-1`). 0.22.0 von `main` aus bauen, Zweig `v0.22.0` beim Bauen, version.json dann `0.22.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.22.0“: `14lDlDF2TbrqD6lMlkTCIc8xhFK2YckfrKVZ5mAP_rS0`.
Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`).

Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.22.0 (gebaut auf Zweig v0.22.0, version.json 0.22.0-1, noch nicht live)
- Marktplatz: Brunnen und grüner Stand nicht auf der Straße, keine Überlappung (gebaut).
- Neuigkeiten: „Aktuelle Version: …“ (gebaut).
- Ladezeit Kartenübersicht: Vorladen mit Vorrang, nicht verkleinert (gebaut).
- Neue Karte groß in der Mitte, Tippen = weiter (gebaut).
- Skalierbare Architektur + Event-Schalter + Mindmap im Drive (gebaut).
- Ministry-Look ab Lv. 10 + Fortschrittsbalken „Neuer Look und Rahmen“ (gebaut) – Ministries jetzt bis Lv. 30 (Entscheidung Lukas; Werte Vorschlag Claude: Ertrag ×3 auf Lv. 10/20/30, sonst Ertrag ×1,5 / Tempo ×1,25; Karten 60–450).
- Balancing-Werkzeug (`npm run balancing`), Sheet „Idle Church – Balancing“, Skill „werte-checken“ (Wunsch Lukas).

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
