-- Idle Church 1.20.6 – Diagnose-Schalter „diagbericht“ (Go Lukas 21.12.2026, vorübergehend). Vor dem Push auf main ausführen
-- (Migration „idlechurch_1_20_6_schalter_diagbericht“). Im Normalfall 'aus'.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('diagbericht', 'aus', 'Diagnose Abstürze (1.20.6)',
   'Diagnose, im Normalfall aus. An: Die App meldet beim Start einmal, was sie lokal gespeichert hat (nur Namen und Größen, kein Spielstand).', null)
on conflict (name) do nothing;
