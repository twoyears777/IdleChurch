-- Idle Church 0.50.0 (Wunsch Lukas 06.12.2026): Kurz-Event „Rave Night“ (48 h, parallel zu Weihnachten) für die Rangliste.
-- Nur eine neue Zeile in idlechurch_events, keine neuen Funktionen. Zeiten = js/inhalte/events/rave-2026.js
-- (start = echter Start, nicht testStart; Tester melden schon vorher, siehe supabase-0.47.0-tester.sql).
-- Bei geänderter Startzeit: Datei anpassen und erneut ausführen (on conflict aktualisiert).
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('rave-2026', '2026-12-06T18:00:00+01:00', '2026-12-08T18:00:00+01:00', '2026-12-08T18:00:00+01:00', '2026-12-15T00:00:00+01:00')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;
