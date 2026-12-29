-- Idle Church 1.31.0 – Schalter für das 48-h-Event „Turmbau zu Babel“ (Wunsch Lukas 29.12.2026, 30.12. 18 Uhr – 1.1.2027 18 Uhr).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung sofort).
-- Rangliste: supabase-1.31.0-babel.sql. Rein additiv; eingespielt 29.12.2026 (Migration idlechurch_1_31_0_schalter_babel).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:babel-2026', 'tester', 'Event Turmbau zu Babel (1.31.0)',
   'Kurz-Event Turmbau zu Babel (48 h, 30.12. 18 Uhr – 1.1. 18 Uhr): Event-Knopf mit Ankündigung sofort, eigener Event-Lauf mit 6 Ministries, Lastkamel, Ziegeln, Quests mit Minispielen (Sprachpaare, Turm stapeln) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
