-- Idle Church 1.31.0: Event „babel-2026“ (Turmbau zu Babel) für die Rangliste – eingespielt 29.12.2026, Migration idlechurch_1_31_0_babel (erzeugt mit node werkzeuge/event-sql.mjs babel-2026)
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('babel-2026', '2026-12-30T18:00:00+01:00', '2027-01-01T18:00:00+01:00', '2027-01-01T18:00:00+01:00', '2027-01-08T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
