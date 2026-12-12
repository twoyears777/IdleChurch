-- Idle Church 0.97.0 – Schalter für die Übersicht „Dein Durchlauf“ (Spielerwunsch + Wunsch Lukas: Tipp auf die Spenden oben zeigt Infos zum Durchlauf).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('uebersicht', 'tester', 'Übersicht „Dein Durchlauf“ (0.97.0)',
   'Tipp auf die Spenden oben in der Leiste öffnet statt „Spenden pro Sekunde“ die Übersicht „Dein Durchlauf“ mit 3 Reitern: Durchlauf (Prestiges, Dauer, Fortschritt, Belohnung, Prüfungen/Gaben), Boni (Spenden- und Tempo-Faktoren für alle und je Ministry) und Offline (Offline-Anteil und Höchstzeit, auch ohne Hirte). Aus: altes Fenster „Spenden pro Sekunde“.', null)
on conflict (name) do nothing;
