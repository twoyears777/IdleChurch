-- Idle Church 0.83.0: Event „kritzel-2026“ (Kritzel-Kirche) für die Rangliste – beim Release vor dem Push einspielen (erzeugt mit node werkzeuge/event-sql.mjs kritzel-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('kritzel-2026', '2026-12-12T18:00:00+01:00', '2026-12-14T18:00:00+01:00', '2026-12-14T18:00:00+01:00', '2026-12-21T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
