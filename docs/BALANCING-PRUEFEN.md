# Balancing prüfen

Zuständig: Economy-&-Balancing-Chat (siehe CLAUDE.md, Regel 12).

## Für alle anderen Chats
Du änderst im Rahmen eines Updates eine Zahl (Kosten, Ertrag, Multiplikator, Formel, Drop-Rate, Timer, Belohnung, Prestige-Wert …)? Dann **pro Änderung eine Zeile unten anfügen**, Status `offen`, im selben Commit wie die Änderung. Nicht selbst auf `geprüft` setzen.

## Für den Balancing-Chat
Offene Zeilen durchgehen, mit `npm run sim` / `npm run sim:prestige` prüfen, Ergebnis in „Prüfung“ notieren, Status auf `geprüft` (oder `angepasst` mit neuem Wert) setzen.

| Datum | Version/Zweig | Datei → Wert | alt → neu | Grund | Status | Prüfung |
|---|---|---|---|---|---|---|
| 01.12.2026 | 0.22.0 / v0.22.0 | `js/inhalte/ministries/*.js` → `karte.level` (alle 13) | bis Lv. 9 → bis Lv. 30: Lv. 10/20/30 Ertrag ×3, sonst abwechselnd Ertrag ×1,5 / Geschwindigkeit ×1,25 | Wunsch Lukas „Ministries bis Level 30“; Werte Vorschlag Claude (Sim: 40 Prestiges viel 23 → 26 Tage, wenig 74 → 85 Tage) | offen | |
| 01.12.2026 | 0.22.0 / v0.22.0 | `js/inhalte/regeln.js` → `kartenFuerLevel` | 9 Einträge → 29 (Lv. 11–30: 60, 70, 80, 90, 100, 115, 130, 145, 160, 175, 200, 225, 250, 275, 300, 330, 360, 390, 420, 450) | gehört zu Lv. 30; Vorschlag Claude | offen | |
| 01.12.2026 | 0.22.0 / v0.22.0 | `js/inhalte/regeln.js` → `ministryLook` | neu: `[{ ab: 10, datei: 'gebaeude-10' }]` | Ministry-Look (Wunsch Lukas), nur Optik | offen | |
| 01.12.2026 | 0.23.0 / v0.23.0 | `js/inhalte/pass.js` → `dauerTage`, `xpStufe1`, `xpWachstum` | neu: 14 Tage; Stufe n = 75 × 1,07^(n−1) Pass-XP (gerundet auf 5; Stufe 1 = 75, Stufe 25 ≈ 380, zusammen ≈ 4.750) | Pass „Die gute Rase“ (Wunsch Lukas: 25 Stufen, unsichtbar auf ~12 Tage viel Spielen, skalierende XP); Werte Vorschlag Claude, geschätzt ≈ 400 Pass-XP/Tag bei viel Spielen, nicht simuliert | offen | |
| 01.12.2026 | 0.23.0 / v0.23.0 | `js/inhalte/pass.js` → `xp` | neu: Truhe 10, Kollekten-Korb 5, Quest-Truhe 10, Karte verbessern 15, Prestige 60, Bonus 1 (max. 30 pro Durchlauf) | Quellen Wunsch Lukas (Boni nach Prestige gedeckelt, Wunsch Lukas); Werte Vorschlag Claude | offen | |
| 01.12.2026 | 0.23.0 / v0.23.0 | `js/inhalte/pass.js` → `stufen` (25 Belohnungen) | neu: Segen 5/10/15/20/25/40; Tempo ×2 5/10/15 Min., ×3 10 Min.; Spenden 10/20/30/45 Min. Ertrag; Truhen Holz, Eisen ×2, Bronze, Silber; Karten Eva 1+5, David 5, Ester 5, Abraham 5, Elia 6 | Mischung Wunsch Lukas; Auswahl/Mengen Vorschlag Claude | offen | |
| 01.12.2026 | 0.23.0 / v0.23.0 | `js/inhalte/regeln.js` → `autoSekunden` + `js/logik/spiel.js` → `autoPreis` | AUTO-Preis fest je Platz → max(fester Platzpreis, autoSekunden × Einkommen/s aller gebauten Ministries); neu: `autoSekunden { leicht: 0, mittel: 120, knifflig: 600 }`, Schwierigkeit je Platz pro Lauf zufällig ausgewogen (Platz 1 leicht, übrige 6 je 2× leicht/mittel/knifflig), alte Läufe = leicht | Wunsch Lukas (Werte Entscheidung Lukas). Sim (`npm run sim`, Muster leicht,mittel,knifflig,leicht,mittel,knifflig,leicht): Wartezeit bis AUTO Viel-Spieler P1–P7 vorher 2 min / 2 min / 6 min / 1,0 h / 3,0 h / 10 h / 1,0 Tag → nachher 2 min / 1,0 h / 1,0 h / 1,1 h / 3,1 h / 10,1 h / 1,0 Tag; Wenig-Spieler P2 2 min → 5 h, P3 5 h → 5 h; Zeit bis erstes Prestige unverändert (Viel 1,1 Tage, Wenig 2,2 Tage; Sim ohne Karten, grob) | offen | |
| 01.12.2026 | 0.23.0 / v0.23.0 | `js/inhalte/regeln.js` → `prestigeChanceMaxPlus`, `prestigeChanceTempo` (Faktor auf `prestigeSelteneChance`, `prestigeSehrSelteneChance`, `prestigeUltraSelteneChance`) | Faktor 1 → 1 + 1 × (1 − e^(−Prestiges/20)) (0 Prestiges ×1, 10 ×1,39, 20 ×1,63, 40 ×1,86, Grenze ×2); neu: `prestigeChanceMaxPlus: 1`, `prestigeChanceTempo: 20` | Wunsch Lukas: Balancing-Chat soll das mitbekommen. Chance auf seltene Karten steigt mit jedem Prestige, mit der Zeit langsamer; Ultra steigt gleich mit (Entscheidung Lukas); keine Anzeige im Spiel | offen | |
