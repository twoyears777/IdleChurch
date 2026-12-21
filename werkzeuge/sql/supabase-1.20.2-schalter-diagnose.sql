-- Idle Church 1.20.2 – Diagnose-Schalter für die iPhone-Abstürze bei offenem Fenster (Go Lukas 21.12.2026). Rein additiv; vor dem
-- Push auf main ausführen (Migration „idlechurch_1_20_2_schalter_diagnose“). Alle drei stehen im Normalfall auf 'aus'.
-- Eingrenzen: einen Schalter auf 'tester' stellen, Lukas öffnet die App neu und stellt den Absturz nach; danach wieder 'aus'.
--   update public.idlechurch_schalter set stufe = 'tester', geaendert = now() where name = 'diagmelder';
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('diagmelder', 'aus', 'Diagnose Abstürze (1.20.2)',
   'Diagnose, im Normalfall aus. An: Der Absturz-Melder geht nicht mehr durch alle Bilder der Seite und schreibt nicht mehr nach jeder Aktion sofort (nur noch alle 2 Sekunden).', null),
  ('diagwelt', 'aus', 'Diagnose Abstürze (1.20.2)',
   'Diagnose, im Normalfall aus. An: Die Welt bleibt hinter offenen Fenstern gezeichnet (wie vor 1.16.1/1.17.1).', null),
  ('diagruhe', 'aus', 'Diagnose Abstürze (1.20.2)',
   'Diagnose, im Normalfall aus. An: Die Welt ruht bei offenem Fenster nicht (wie vor 1.18.0).', null)
on conflict (name) do nothing;
