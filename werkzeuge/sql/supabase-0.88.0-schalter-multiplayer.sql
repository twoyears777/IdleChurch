-- Idle Church 0.88.0 – Schalter für den Koop-Multiplayer (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('multiplayer', 'tester', 'Koop-Multiplayer (0.88.0)',
   'Knopf „Koop“ im Spiel: Freund per Spitzname einladen, gemeinsam auf einer Karte mit gemeinsamem Konto bauen, Ministries nur gemeinsam freischalten. Sieg = Platz 7 auf Stufe 10 (1 Pack + 50 Segen, Koop-Rangliste). Aus: Knopf weg, laufende Partien bleiben auf dem Server.', null)
on conflict (name) do nothing;
