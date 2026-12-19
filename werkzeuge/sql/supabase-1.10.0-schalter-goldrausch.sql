-- Idle Church 1.10.0 – Schalter für das Kurz-Event „Goldrausch“ (Wunsch Lukas 19.12.2026, 21.12. 18 Uhr – 23.12. 18 Uhr).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung sofort).
-- Rangliste: supabase-1.10.0-goldrausch.sql. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:goldrausch-2026', 'tester', 'Event Goldrausch (1.10.0)',
   'Kurz-Event Goldrausch (48 h, 21.12. 18 Uhr – 23.12. 18 Uhr): Event-Knopf mit Ankündigung sofort, eigener Event-Lauf im Wilden Westen mit 6 Ministries, Postkutsche, Goldnuggets und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
