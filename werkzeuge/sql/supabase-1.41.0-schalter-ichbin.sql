-- Idle Church 1.41.0 – Schalter für die Rainbow-Karte „ICH BIN“ (Go Lukas 01.01.2027). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_41_0_schalter_ichbin“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('ichbin', 'tester', 'Rainbow-Karte ICH BIN (1.41.0)',
   'Drei Lichter für alle, die Jahwe, Jesus und den Heiligen Geist haben, Finale in DESERT, Karte „ICH BIN“ mit „Drei in eins“ und Regenbogen. Braucht den Schalter dreieinigkeit. Aus: nichts davon ist zu sehen, der Fortschritt bleibt gespeichert.', null)
on conflict (name) do nothing;
