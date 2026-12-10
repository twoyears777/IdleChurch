-- Idle Church 0.80.0 – Schalter für die Bonusstufen im Pass (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester (Lukas prüft auf seinem Konto), danach freischalten:
--   update public.idlechurch_schalter set stufe = 'an', geaendert = now() where name = 'passbonus';
-- Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz) values
  ('passbonus', 'tester', 'Bonusstufen im Pass (0.80.0)')
on conflict (name) do nothing;
