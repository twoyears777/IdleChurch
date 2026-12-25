-- Idle Church 1.25.0: Event „arche-2026“ (Arche Noah) für die Rangliste – beim Release vor dem Push einspielen (erzeugt mit node werkzeuge/event-sql.mjs arche-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('arche-2026', '2026-12-27T18:00:00+01:00', '2026-12-29T18:00:00+01:00', '2026-12-29T18:00:00+01:00', '2027-01-05T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
