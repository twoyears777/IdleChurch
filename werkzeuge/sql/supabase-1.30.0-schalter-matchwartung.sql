-- 1.30.0: Schalter „Wartung“ für DESERT (Go Lukas 28.12.2026). Rein additiv; zusammen mit dem Release ausführen.
-- Der Spielserver liest ihn selbst (server/match/wartung.mjs), auch für Gäste ohne Konto. Fehlt die Zeile, gilt „aus“.
-- freigegeben ist gesetzt, damit das Admin-Panel beim Umlegen keine Neuigkeiten-Meldung anbietet.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('matchwartung', 'aus', 'DESERT, Wartung',
   'An: Mit Freunden startet nichts Neues, laufende Runden spielen zu Ende. Spieler und Gäste lesen „Server werden grade gewartet, probier es in wenigen Minuten nochmal“. Nach 5 Minuten läuft keine Runde mehr. Gegen Bots geht weiter. Nur für Tester = Aus.', now())
on conflict (name) do nothing;
