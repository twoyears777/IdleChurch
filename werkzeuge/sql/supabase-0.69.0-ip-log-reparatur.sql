-- Idle Church 0.69.0 – Reparatur nach dem Code-Check (Claude, 09.12.2026). Rein additiv, schadet keiner App-Version,
-- Eingespielt am 09.12.2026, 10:42 (Go Lukas, apply_migration „idlechurch_0_69_0_ip_log_reparatur“).
--
-- Fehler: supabase-0.61.0-diamant-versuche.sql hat den Check idlechurch_ip_log_art_check neu angelegt und dabei die Arten
-- 'nutzung', 'prestige_zeit' und 'zurueckholen' (ab 0.56.0, idlechurch_ip_grenze) vergessen. Seitdem (08.12.2026) scheitert
-- jeder Eintrag ins IP-Log dieser Arten mit Fehler 23514:
--   - idlechurch_nutzung_melden fängt den Fehler und antwortet still 'wert' → keine Nutzungsdaten mehr seit 08.12.
--   - idlechurch_prestige_zeit_melden bricht ab (HTTP 400) → keine Prestige-Zeiten mehr seit 08.12.
-- Live geprüft am 09.12.2026: Tabellen idlechurch_nutzung_sitzungen / idlechurch_prestige_zeiten ohne Einträge ab 08.12.,
-- Edge-Logs: idlechurch_prestige_zeit_melden 12× 400 (proxy_status error=23514).

alter table public.idlechurch_ip_log drop constraint if exists idlechurch_ip_log_art_check;
alter table public.idlechurch_ip_log add constraint idlechurch_ip_log_art_check
  check (art = any (array['fehlversuch'::text, 'registrierung'::text, 'feedback'::text, 'diamant'::text,
                          'nutzung'::text, 'prestige_zeit'::text, 'zurueckholen'::text]));

-- Performance-Hinweise des Supabase-Advisors (Fremdschlüssel ohne Index; beim Löschen eines Kontos wird sonst die ganze
-- Tabelle durchsucht). Klein, ohne Wirkung auf das Spiel.
create index if not exists idlechurch_event_rangliste_konto_idx on public.idlechurch_event_rangliste (konto_id);
create index if not exists idlechurch_diamant_versuche_konto_idx on public.idlechurch_diamant_versuche (konto_id);

-- Hinweis für künftige Migrationen: Wer den Check erweitert, muss ALLE Arten nennen (hier vollständig, Stand 0.69.0).
