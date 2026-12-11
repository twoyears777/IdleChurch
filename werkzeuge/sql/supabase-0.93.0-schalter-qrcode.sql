-- Idle Church 0.93.0 – Schalter für „QR-Code scannen“ / Bonus-Codes (Wunsch Lukas 11.12.2026, Jugendkreis).
-- Erst nur für Tester, danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('qrcode', 'tester', 'QR-Code scannen (0.93.0)',
   'Knopf „QR-Code scannen“ in den Einstellungen und Einlösen über den Link ?code=… (QR-Aushang). Code „jugendkreis“ = 100 Segen, einmal je Spielstand, gilt bis 12.12.2026 00:00. Aus: Knopf weg, Links mit Code öffnen nur das Spiel.', null)
on conflict (name) do nothing;
