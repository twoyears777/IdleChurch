-- Idle Church 1.34.0 – drei weitere 48-h-Events nach Jona (Wunsch Lukas 30.12.2026): Zeilen für die Event-Ranglisten. Rein additiv. Migration idlechurch_1_34_0_events.
-- Idle Church: Event „josef-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('josef-2027', '2027-01-11T18:00:00+01:00', '2027-01-13T18:00:00+01:00', '2027-01-13T18:00:00+01:00', '2027-01-20T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
-- Idle Church: Event „kana-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('kana-2027', '2027-01-14T18:00:00+01:00', '2027-01-16T18:00:00+01:00', '2027-01-16T18:00:00+01:00', '2027-01-23T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
-- Idle Church: Event „rotesmeer-2027“ für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('rotesmeer-2027', '2027-01-17T18:00:00+01:00', '2027-01-19T18:00:00+01:00', '2027-01-19T18:00:00+01:00', '2027-01-26T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
