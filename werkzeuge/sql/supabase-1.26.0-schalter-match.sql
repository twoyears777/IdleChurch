-- Idle Church 1.26.0 – Schalter für die Testversion des Match-Spiels (Wunsch Lukas 26.12.2026). Rein additiv; erst mit dem Release
-- ausführen (vor dem Push auf main, Migration „idlechurch_1_26_0_schalter_match“).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('match', 'tester', 'Match-Spiel in der Wüste, Testversion (1.26.0)',
   'Match-Spiel „Wüstenrunde“ (Arbeitstitel): du gegen 3 Bots, wer zuletzt wach ist, gewinnt. Testversion ohne Belohnung, der Spielstand der Kirche bleibt unberührt. Aus: Der Knopf auf der Startseite ist unsichtbar.', null)
on conflict (name) do nothing;
