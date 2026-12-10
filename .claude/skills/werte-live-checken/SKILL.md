---
name: werte-live-checken
description: Idle Church – anonyme Nutzungsdaten (ab 0.25.0) aus Supabase gesammelt lesen, mit `npm run sim` / `npm run sim:prestige` vergleichen und Lukas kurz zusammenfassen. Auslöser: Lukas schreibt „Werte live checken“.
---

# Werte live checken

Regeln aus CLAUDE.md gelten (kurz, Deutsch, Quelle nennen: „aus den Live-Daten“, „aus der Simulation“, „Vorschlag Claude“). Daten: Supabase-Projekt „manna“ (`atdfiktajxmhjqrhwgbb`), nur Tages-Summen ohne Geräte-/Konto-ID (Migration `werkzeuge/sql/supabase-0.25.0-nutzungsdaten.sql`, Client `js/logik/nutzung.js`):
- `idlechurch_nutzung_summen` (tag, version, stufe, waehrung spenden|segen|karten, quelle, richtung 1 = Quelle / -1 = Senke, betrag, anzahl)
- `idlechurch_nutzung_meilensteine` (art 'bau' = erster Bau je Platz mit aktiv_sek/echt_sek seit Laufbeginn; 'prestige' = segen/karten, platz = gebaute Plätze; zeit_klasse = Untergrenze aktive Minuten)
- `idlechurch_nutzung_sitzungen` (klasse_sek = Untergrenze Sitzungsdauer, anzahl, sek_summe)
- `idlechurch_teilen` (ab 0.84.0, Spiel teilen: tag, art geteilt|kopiert|geoeffnet|konto, anzahl; ohne Kennung)
- Prestige-Zeiten stehen weiter in `idlechurch_prestige_zeiten` (0.23.0): dort nur `prestige_nr, echtzeit_h, aktiv_h, version` lesen, keine Kennung/Namen.
`stufe` = grobe Prestige-Stufe (0, 1, 2, 3–4 = 3, 5–9 = 5, 10–19 = 10, 20–49 = 20, 50+ = 50).

## Datenschutz (Regel 9)
Nur gesammelt auswerten. Keine Einzelgeräte rekonstruieren, nichts aus Tabellen in Docs/Sheets/Repo kopieren außer Lukas sagt es. Wenige Spieler in einer Stufe → nur „zu wenige Daten“ sagen (unter 5 Meldungen keine Werte nennen).

## 1. Lesen (Supabase `execute_sql`, Zeitraum nach Lukas, sonst letzte 7 Tage, aktuelle Version)
```sql
-- Quellen/Senken je Währung (Anteil pro Quelle)
select version, waehrung, quelle, richtung, sum(betrag) betrag, sum(anzahl) anzahl
from public.idlechurch_nutzung_summen where tag >= current_date - 7 group by 1,2,3,4 order by 1,2,4 desc,5 desc;
-- Erster Bau je Platz: Ø Echtzeit/aktive Zeit (vergleichbar mit P1–P7 aus npm run sim)
select version, stufe, platz, sum(anzahl) n, round((sum(echt_sek_summe)/sum(anzahl)/60)::numeric,1) echt_min,
  round((sum(aktiv_sek_summe)/sum(anzahl)/60)::numeric,1) aktiv_min
from public.idlechurch_nutzung_meilensteine where art='bau' and tag >= current_date - 7 group by 1,2,3 order by 1,2,3;
-- Verteilung (zeit_klasse) bei Bedarf: ... group by platz, zeit_klasse
-- Prestige: Segen/Karten je Prestige
select version, stufe, sum(anzahl) n, round((sum(segen_summe)/sum(anzahl))::numeric) segen, round(sum(karten_summe)::numeric/sum(anzahl),1) karten
from public.idlechurch_nutzung_meilensteine where art='prestige' and tag >= current_date - 7 group by 1,2 order by 1,2;
-- Sitzungen
select version, klasse_sek, sum(anzahl) n, round((sum(sek_summe)/sum(anzahl))::numeric) sek
from public.idlechurch_nutzung_sitzungen where tag >= current_date - 7 group by 1,2 order by 1,2;
-- Spiel teilen (ab 0.84.0): verschickt/kopiert, über Link geöffnet, daraus Konto (je Gerät 1×)
select art, sum(anzahl) n from public.idlechurch_teilen where tag >= current_date - 7 group by 1 order by 1;
-- Prestige-Dauer (0.23.0)
select version, prestige_nr, count(*) n, round(avg(echtzeit_h),1) echt_h, round(avg(aktiv_h),1) aktiv_h
from public.idlechurch_prestige_zeiten where erstellt >= now() - interval '7 days' group by 1,2 order by 1,2;
```

## 2. Simulation
`npm run sim` (P1–P7 = Zeit bis Platz gebaut, AUTO, Prestige; Spieler „viel“/„wenig“) und `npm run sim:prestige` (Prestige-Dauer, Karten je Prestige, Pass-XP). Nur die Zusammenfassung lesen.

## 3. Chat an Lukas (kurz)
- Datenlage: Meldungen/Zeitraum/Versionen.
- Tabelle Live vs. Simulation: Platz-Zeiten (echt), Prestige-Dauer, Karten/Segen je Prestige; Abweichung > 30 % markieren.
- Segen: größte Quellen und Senken (Anteile), Verhältnis Quelle/Senke; Karten genauso. Sitzungsdauer (Median-Klasse).
- Je Auffälligkeit ein Vorschlag (Vorschlag Claude). Zahlen werden nicht geändert – das macht der Balancing-Chat (Regel 12); auf Wunsch Zeile in `docs/BALANCING-PRUEFEN.md`.
