-- Idle Church 1.10.0: Event „goldrausch-2026“ (Goldrausch) für die Rangliste – beim Release vor dem Push einspielen (erzeugt mit node werkzeuge/event-sql.mjs goldrausch-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('goldrausch-2026', '2026-12-21T18:00:00+01:00', '2026-12-23T18:00:00+01:00', '2026-12-23T18:00:00+01:00', '2026-12-30T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
