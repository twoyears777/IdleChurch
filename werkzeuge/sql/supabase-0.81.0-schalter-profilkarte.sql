-- Idle Church 0.81.0 – Schalter für „Profil-Karte gestalten“ (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester (Lukas prüft auf seinem Konto), danach freischalten:
--   update public.idlechurch_schalter set stufe = 'an', geaendert = now() where name = 'profilkarte';
-- Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz) values
  ('profilkarte', 'tester', 'Profil-Karte gestalten (0.81.0)')
on conflict (name) do nothing;
