-- Idle Church 0.88.0 – Schalter für das Kurz-Event „Dirt-Kirche“ (block-2026, Wunsch Lukas 10.12.2026, Start 12.12. 18 Uhr).
-- Erst nur für Tester (Lukas testet ab testStart), vor dem 12.12. 18 Uhr für alle freischalten (startet die Ankündigung):
--   update public.idlechurch_schalter set stufe = 'an', geaendert = now() where name = 'event:block-2026';
-- Rangliste: supabase-0.88.0-block.sql. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz) values
  ('event:block-2026', 'tester', 'Event Dirt-Kirche (0.88.0)')
on conflict (name) do nothing;
