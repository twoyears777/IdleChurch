-- Idle Church 1.5.0: Event „dschungel-2026“ (Dschungel-Kirche) für die Rangliste – beim Release vor dem Push einspielen (erzeugt mit node werkzeuge/event-sql.mjs dschungel-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('dschungel-2026', '2026-12-18T18:00:00+01:00', '2026-12-20T18:00:00+01:00', '2026-12-20T18:00:00+01:00', '2026-12-27T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
