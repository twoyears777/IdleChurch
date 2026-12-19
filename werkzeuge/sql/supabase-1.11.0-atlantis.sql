-- Idle Church 1.11.0: Event „atlantis-2026“ (Atlantis) für die Rangliste – beim Release vor dem Push einspielen (erzeugt mit node werkzeuge/event-sql.mjs atlantis-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('atlantis-2026', '2026-12-24T18:00:00+01:00', '2026-12-26T18:00:00+01:00', '2026-12-26T18:00:00+01:00', '2027-01-02T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
