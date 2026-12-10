-- Idle Church 0.87.1 – Schalter für „Gaben überarbeitet“ (Wunsch Lukas 10.12.2026, Notizen aus der Charakter-Übersicht).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('gabenneu', 'tester', 'Gaben überarbeitet (0.87.1)',
   'Neue Werte für Adam, Jona, Gideon, Lazarus, Maria, Josef, Mirjam, Ruth, Kain, Gabriel, Abraham, Timotheus, Salomo und Josua; Offline-Belohnung höchstens 120 % statt 100 %. Aus: alte Werte.', null)
on conflict (name) do nothing;
