-- Idle Church 0.86.0 – Schalter für „Charakter-Karten bis Level 30“ (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('charakterlevel30', 'tester', 'Charakter-Karten bis Level 30 (0.86.0)',
   'Charakter-Karten steigen bis Level 30 (vorher 10). Ab Level 11 wird die Gabe jedes Charakters weiter besser, mit halber Steigerung. Aus: höchstes Level wieder 10; schon erreichte höhere Level bleiben.', null)
on conflict (name) do nothing;
