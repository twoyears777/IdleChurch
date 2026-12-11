-- Idle Church 0.91.0 – Schalter für den Event-Kalender im Admin-Panel (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen (nach supabase-0.91.0-kalender-update.sql).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('serverevents', 'tester', 'Event-Kalender (0.91.0)',
   'Events aus dem Admin-Kalender (neu angelegte Events und dort eingestellte Belohnungen) gelten im Spiel. Aus: nur Events und Belohnungen aus dem Code.', null)
on conflict (name) do nothing;
