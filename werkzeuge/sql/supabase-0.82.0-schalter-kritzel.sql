-- Idle Church 0.82.0 – Schalter für das Kurz-Event „Kritzel-Kirche“ (Wunsch Lukas 10.12.2026, Termin noch offen).
-- Erst nur für Tester (Lukas testet ab testStart), mit echtem Termin in js/inhalte/events/kritzel-2026.js freischalten:
--   update public.idlechurch_schalter set stufe = 'an', geaendert = now() where name = 'event:kritzel-2026';
-- Rangliste zusätzlich: node werkzeuge/event-sql.mjs kritzel-2026. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz) values
  ('event:kritzel-2026', 'tester', 'Event Kritzel-Kirche (0.82.0)')
on conflict (name) do nothing;
