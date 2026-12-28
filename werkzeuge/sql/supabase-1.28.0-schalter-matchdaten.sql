-- 1.28.0: Schalter für die Spieldaten der Testphase von DESERT (supabase-1.28.0-match-daten.sql). Gleich „an“: Es melden nur Handys, für die DESERT selbst frei ist.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('matchdaten', 'an', 'DESERT, Testphase (1.28.0)',
   'DESERT: Handys melden, wer mit wem gespielt hat (Reiter „DESERT“). Auf der Startseite der Live-Matches steht dazu klein ein Hinweis. Aus: kein Hinweis mehr, es wird nichts mehr gemeldet und nichts mehr angenommen. Alte Runden löschen sich nach 90 Tagen.', now())
on conflict (name) do nothing;
