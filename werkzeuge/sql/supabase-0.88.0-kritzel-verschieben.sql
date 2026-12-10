-- Idle Church 0.88.0 – Kritzel-Kirche verschieben (Lukas 10.12.2026: Dirt zuerst, Kritzel danach).
-- Die Rangliste auf dem Server nimmt Event-Sterne nur im Zeitraum der Zeile in idlechurch_events an; ohne dieses Update
-- gälte dort weiter 12.12.–14.12. Zeiten wie in js/inhalte/events/kritzel-2026.js. testStart/ankuendigungAb bleiben.
-- Hat Lukas die Kritzel-Zeiten im Admin-Panel geändert (zeiten_geaendert nicht leer), liefert das Panel diese Zeile an
-- die Spiele (Schalter eventzeiten) – dann gelten nach dem Update ebenfalls die neuen Zeiten. Vorher prüfen:
--   select id, start, ende, rangliste_ende, belohnung_bis, zeiten_geaendert from public.idlechurch_events where id in ('kritzel-2026', 'block-2026');
-- Beim Release vor dem Push einspielen (zusammen mit supabase-0.88.0-block.sql).
update public.idlechurch_events set start = '2026-12-15T18:00:00+01:00', rangliste_ende = '2026-12-17T18:00:00+01:00',
  ende = '2026-12-17T18:00:00+01:00', belohnung_bis = '2026-12-24T00:00:00+01:00'
where id = 'kritzel-2026';
