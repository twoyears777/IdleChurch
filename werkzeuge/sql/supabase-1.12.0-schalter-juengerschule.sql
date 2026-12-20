-- Idle Church 1.12.0 – Schalter für die Jüngerschaftsschule (Wunsch Lukas 20.12.2026). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_12_0_schalter_juengerschule“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('juengerschule', 'tester', 'Jüngerschaftsschule (1.12.0)',
   'Neues episches Ministry Jüngerschaftsschule mit Jünger-Rätseln (Sammlung → Ministries). Levelt nur über gelöste Rätsel. Aus: Rätsel, Ministry und seine Gabe sind unsichtbar bzw. wirken nicht; gelöste Rätsel bleiben gespeichert.', null)
on conflict (name) do nothing;
