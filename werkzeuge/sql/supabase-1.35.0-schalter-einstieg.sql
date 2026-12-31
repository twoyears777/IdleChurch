-- Idle Church 1.35.0 – Schalter für den Einstieg neuer Spieler (Wunsch Lukas 31.12.2026). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_35_0_schalter_einstieg“).
-- Gleich 'an': neue Spieler sind nie eingeloggt, also nie Tester. Der Schalter ist die Notbremse (aus = alte Ansicht).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('einstieg', 'an', 'Einstieg neue Spieler (1.35.0)',
   'Nur ganz neue Spielstände: Anleitung im ersten Durchlauf (Sprechblase + Zeiger: Münze, Stufe, Bauen, AUTO, Quests, Ziel), Quests erst ab Schritt „Quests“, im ersten Durchlauf ganze Zahlen, auf idlechurch.de kein Umzugs-Fenster für Neue. Alte Spielstände sehen nichts davon. Aus = alte Ansicht.', now())
on conflict (name) do nothing;
