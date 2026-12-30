-- Idle Church 1.33.0 – drei neue 48-h-Events (Wunsch Lukas 30.12.2026): Zeilen für die Event-Ranglisten. Rein additiv. Migration idlechurch_1_33_0_events.
-- Idle Church: Event „david-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('david-2027', '2027-01-02T18:00:00+01:00', '2027-01-04T18:00:00+01:00', '2027-01-04T18:00:00+01:00', '2027-01-11T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
-- Idle Church: Event „speisung-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('speisung-2027', '2027-01-05T18:00:00+01:00', '2027-01-07T18:00:00+01:00', '2027-01-07T18:00:00+01:00', '2027-01-14T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
-- Idle Church: Event „jona-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('jona-2027', '2027-01-08T18:00:00+01:00', '2027-01-10T18:00:00+01:00', '2027-01-10T18:00:00+01:00', '2027-01-17T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
