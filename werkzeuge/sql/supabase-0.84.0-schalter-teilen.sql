-- Idle Church 0.84.0 – Schalter für „Spiel teilen“ (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('teilen', 'tester', 'Spiel teilen (0.84.0)',
   'Knopf „Spiel teilen“ in den Einstellungen (zwischen Konto und Musik): öffnet das Teilen-Menü des Handys mit Text und Link, sonst wird der Link kopiert. Gezählt wird anonym (Übersicht im Admin-Panel). Aus: Knopf weg; geteilte Links funktionieren weiter.', null)
on conflict (name) do nothing;
