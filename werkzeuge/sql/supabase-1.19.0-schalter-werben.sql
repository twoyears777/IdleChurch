-- Idle Church 1.19.0 – Schalter für „Freunde einladen“ (Wunsch Lukas 21.12.2026). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_19_0_schalter_werben“), zusammen mit supabase-1.19.0-werben.sql.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('werben', 'tester', 'Freunde einladen (1.19.0)',
   'Freunde einladen (Einstellungen): persönlicher Link oder Benutzername beim Konto-Erstellen. Freund: 100 Segen zum Start + epische Karte nach 10 Prestiges; Werber: 30 Segen je Prestige des Freundes (höchstens 300 je Freund). Aus: Knopf, Fenster und Feld sind unsichtbar; schon eingetragene Freunde bleiben gespeichert.', null)
on conflict (name) do nothing;
