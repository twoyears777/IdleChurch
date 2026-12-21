-- Idle Church 1.20.3 – grobe Diagnose-Schalter für die iPhone-Abstürze bei offenem Fenster (Go Lukas 21.12.2026). Vor dem Push auf
-- main ausführen (Migration „idlechurch_1_20_3_schalter_diagnose“). Die drei Schalter aus 1.20.2 (diagmelder, diagwelt, diagruhe)
-- halfen nicht und werden gelöscht. Alle drei neuen stehen im Normalfall auf 'aus'.
-- Eingrenzen: einen Schalter auf 'tester' stellen, Lukas öffnet die App neu und stellt den Absturz nach; danach wieder 'aus'.
--   update public.idlechurch_schalter set stufe = 'tester', geaendert = now() where name = 'diagstill';
delete from public.idlechurch_schalter where name in ('diagmelder', 'diagwelt', 'diagruhe');
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('diagstill', 'aus', 'Diagnose Abstürze (1.20.3)',
   'Diagnose, im Normalfall aus. An: Alle Animationen und Übergänge im Spiel sind abgeschaltet.', null),
  ('diagstarr', 'aus', 'Diagnose Abstürze (1.20.3)',
   'Diagnose, im Normalfall aus. An: Offene Fenster werden nicht mehr laufend aktualisiert, nur noch nach einer Aktion.', null),
  ('diagbilder', 'aus', 'Diagnose Abstürze (1.20.3)',
   'Diagnose, im Normalfall aus. An: In Fenstern werden keine Bilder gezeigt (nur Rahmen und Text).', null)
on conflict (name) do nothing;
