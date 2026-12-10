-- Idle Church 0.80.0 – Schalter für den Tag-Nacht-Rhythmus der Welt (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester (Lukas prüft auf seinem Konto), danach freischalten:
--   update public.idlechurch_schalter set stufe = 'an', geaendert = now() where name = 'tagnacht';
-- Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz) values
  ('tagnacht', 'tester', 'Tag-Nacht-Rhythmus der Welt (0.80.0)')
on conflict (name) do nothing;
