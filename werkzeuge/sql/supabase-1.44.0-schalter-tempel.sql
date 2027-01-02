-- Idle Church 1.44.0 – Schalter für das Minispiel „Salomos Tempel“ (Go Lukas 02.01.2027). Rein additiv; vor dem Push auf main ausführen
-- (Migration „idlechurch_1_44_0_schalter_tempel“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('tempel', 'tester', 'Minispiel Salomos Tempel (1.44.0)',
   'Minispiel Salomos Tempel: Steine stapeln, volle Reihen bauen den Tempel, Bestwert + Online-Rangliste, Segen-Preise am 06.01.2027, 18 Uhr. Ersetzt den Knopf von Himmelfahrt auf der Startseite. Aus: Himmelfahrt ist wieder da; Bestwerte bleiben gespeichert.', null)
on conflict (name) do nothing;
