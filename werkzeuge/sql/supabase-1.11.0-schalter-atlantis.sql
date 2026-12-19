-- Idle Church 1.11.0 – Schalter für das Kurz-Event „Atlantis“ (Wunsch Lukas 19.12.2026, 24.12. 18 Uhr – 26.12. 18 Uhr).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung sofort).
-- Rangliste: supabase-1.11.0-atlantis.sql. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:atlantis-2026', 'tester', 'Event Atlantis (1.11.0)',
   'Kurz-Event Atlantis (48 h, 24.12. 18 Uhr – 26.12. 18 Uhr): Event-Knopf mit Ankündigung sofort, eigener Event-Lauf auf dem Meeresgrund mit 6 Ministries, U-Boot, Perlen und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten); statt Vögeln schwimmen Fische. Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
