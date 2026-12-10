-- Idle Church 0.75.0 – Danke-Meldung mit Booster-Pack an ALLE Konten (Wunsch Lukas 10.12.2026).
-- Erst ausführen, wenn 0.75.0 live ist und supabase-0.75.0-meldung-booster.sql gelaufen ist.
-- Titel/Text/Knopf: Vorschlag Claude nach Lukas' Worten („Einfach nur ein kurzes Danke, dass du IdleChurch spielst“).
-- Je Konto genau eine Meldung (zweites Ausführen legt keine doppelten an).
insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, booster)
select k.id, 'Danke! 💛',
  'Einfach nur ein kurzes Danke, dass du IdleChurch spielst! Als kleines Dankeschön gibt''s ein Booster-Pack mit 5 Karten – mit etwas Glück ist sogar eine epische dabei.',
  'Aufreißen!', 'danke'
from public.idlechurch_konten k
where not exists (select 1 from public.idlechurch_meldungen m where m.konto_id = k.id and m.booster = 'danke');
