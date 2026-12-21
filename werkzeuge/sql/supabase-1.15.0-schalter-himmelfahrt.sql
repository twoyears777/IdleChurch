-- Idle Church 1.15.0 – Schalter für das Minispiel „Himmelfahrt“ (Wunsch Lukas 21.12.2026). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_15_0_schalter_himmelfahrt“), zusammen mit supabase-1.15.0-himmelfahrt.sql.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('himmelfahrt', 'tester', 'Minispiel Himmelfahrt (1.15.0)',
   'Minispiel Himmelfahrt (Sammlung → Charaktere): auf drei Spuren nach oben fliegen und ausweichen, Bestwert + Online-Rangliste, keine Belohnungen. Aus: Knopf und Fenster sind unsichtbar; Bestwerte bleiben gespeichert.', null)
on conflict (name) do nothing;
