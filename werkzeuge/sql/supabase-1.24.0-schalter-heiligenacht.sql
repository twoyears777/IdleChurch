-- 1.24.0: Schalter für die Weihnachtsaktion „Die Heilige Nacht“ (24.–26.12.2026). Erst nach dem Release einspielen.
-- Für alle freischalten: im Admin-Panel auf „an“ stellen (oder unten 'tester' durch 'an' ersetzen).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('heiligenacht', 'tester', 'Die Heilige Nacht (1.24.0)',
   'Weihnachtsaktion 24.–26.12.2026: eigene Krippe, drei Geschenke, Weg der Weisen (Quest-Truhen), Weihnachtsgruß zum Verschicken, Profil-Hintergrund „Heilige Nacht“. Endet von selbst am 26.12. um 24 Uhr. Danach an lassen, sonst fehlt der verdiente Profil-Hintergrund in der Auswahl.', null)
on conflict (name) do nothing;
