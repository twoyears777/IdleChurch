-- Idle Church 1.32.1 – Schalter für die drei neuen Ministries (Go Lukas 29.12.2026: „Go, für Tester einbauen“). Rein additiv; vor dem
-- Push auf main ausführen (Migration „idlechurch_1_32_1_schalter_neueministries“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('neueministries', 'tester', 'Neue Ministries (1.32.1)',
   'Gemeindegarten (Selten), Livestream (Sehr Selten) und Missionsflieger (Ultra Selten) mit ihren Gaben. Aus: Die Karten kommen nicht aus Truhen, Karten-Shop und Trades, sind nicht in der Sammlung und nicht wählbar, die Gaben wirken nicht. Schon gezogene Karten bleiben gespeichert.', null)
on conflict (name) do nothing;
