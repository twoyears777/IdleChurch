-- Idle Church 0.65.0 (Wunsch Lukas 08.12.2026): Mini-Event „Eisdisco“ (48 h, parallel zu Weihnachten) für die Rangliste.
-- Nur eine neue Zeile in idlechurch_events, keine neuen Funktionen. Zeiten = js/inhalte/events/eisdisco-2026.js.
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('eisdisco-2026', '2026-12-09T18:00:00+01:00', '2026-12-11T18:00:00+01:00', '2026-12-11T18:00:00+01:00', '2026-12-18T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
