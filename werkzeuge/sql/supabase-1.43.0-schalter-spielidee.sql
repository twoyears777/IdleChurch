-- Idle Church 1.43.0 – Schalter für die Minispiel-Ideen (Go Lukas 02.01.2027). Rein additiv; vor dem Push auf main ausführen
-- (Migration „idlechurch_1_43_0_schalter_spielidee“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('spielidee', 'tester', 'Minispiel-Ideen einschicken (1.43.0)',
   'Knopf neben dem Feedback: „Dein eigenes Mini-Spiel in IdleChurch!“ mit Textfeld, einmal eine Sprechblase dazu. Aus: Knopf und Sprechblase sind weg, schon geschickte Ideen bleiben im Admin-Panel.', null)
on conflict (name) do nothing;
