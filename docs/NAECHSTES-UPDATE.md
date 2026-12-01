# Idle Church – Nächstes Update: 0.21.0

Live: 0.20.0 (01.12.2026, 08:55, `main` 3048bc8, version.json `0.20.0-1`). 0.21.0 von `main` aus bauen, Zweig `v0.21.0` beim Bauen, version.json dann `0.21.0-1`.
Release-Plan-Doc „Idle Church – Release-Plan 0.21.0“: `1mdCLtRFyPRjrJLdHa2yD3wbtdGNe0fAYnrz4QBj1iyE`.
Maßgeblich sind das Sheet „Idle Church – Planung“ (Tabs „Update-Auftrag“, „Charaktere“) und das Release-Plan-Doc; hier nur die Kurzfassung. Ablauf: „Release-Check“ (`.claude/skills/release-check/SKILL.md`).

Nach jedem Release: diese Datei auf die nächste Version umstellen (Kopfzeile, Wünsche leeren, Offen-Liste behalten/aktualisieren).

## Wünsche für 0.21.0 (alle gebaut 01.12.2026, Zweig v0.21.0, 0.21.0-1)
- Tempo-Knopf ▶▶ ×3 (Bezug 0.20-11), Marktplatz mit Deko/Animationen, Changelog „Neuigkeiten“, Prestige-Animation, Leiste Ministries/Charaktere, Shop-Punkt nur Korb, Login + Cloud-Spielstand, Vögel.
- Charaktere: Eva (Ultra Selten, antippen → ×2 Tempo 5 Min), Stephanus (Sehr Selten, ×2 Spenden ohne Lobpreis).

## Vor dem Release 0.21.0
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
