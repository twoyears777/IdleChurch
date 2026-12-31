-- Idle Church 1.36.2 – Schalter für das Silvester-Feuerwerk über der Map (Wunsch Lukas 31.12.2026). Rein additiv; vor dem Push
-- auf main ausführen (Migration „idlechurch_1_36_2_schalter_feuerwerk“). Läuft ohnehin nur 31.12.2026 bis 1.1.2027 23:59 (Gerätezeit).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('feuerwerk', 'an', 'Silvester-Feuerwerk (1.36.2)',
   'Raketen und Funken über der Map, nur 31.12.2026 bis 1.1.2027 23:59 (Gerätezeit). Aus = sofort kein Feuerwerk mehr.', null)
on conflict (name) do nothing;
