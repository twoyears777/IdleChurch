-- Idle Church 1.5.0 – Schalter für das Kurz-Event „Dschungel-Kirche“ (Wunsch Lukas 15.12.2026, 18.12. 18 Uhr – 20.12. 18 Uhr).
-- Erst nur für Tester (Lukas testet ab testStart), dann im Admin-Panel für alle freigeben (Ankündigung ab 17.12. 18 Uhr).
-- Rangliste: supabase-1.5.0-dschungel.sql. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:dschungel-2026', 'tester', 'Event Dschungel-Kirche (1.5.0)',
   'Kurz-Event Dschungel-Kirche (48 h, 18.12. 18 Uhr – 20.12. 18 Uhr): Event-Knopf mit Ankündigung ab 17.12. 18 Uhr, eigener Event-Lauf im Urwald mit 6 Ministries, Safari-Jeep, Bananen und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
