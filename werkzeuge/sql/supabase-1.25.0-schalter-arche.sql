-- Idle Church 1.25.0 – Schalter für das Kurz-Event „Arche Noah“ (Wunsch Lukas 25.12.2026, 27.12. 18 Uhr – 29.12. 18 Uhr).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung sofort).
-- Rangliste: supabase-1.25.0-arche.sql. Rein additiv; vor dem Push auf main ausführen (noch nicht eingespielt).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:arche-2026', 'tester', 'Event Arche Noah (1.25.0)',
   'Kurz-Event Arche Noah (48 h, 27.12. 18 Uhr – 29.12. 18 Uhr): Event-Knopf mit Ankündigung sofort, eigener Event-Lauf mit 6 Ministries, Elefant, Ölzweigen und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
