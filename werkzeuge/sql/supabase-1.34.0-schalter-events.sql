-- Idle Church 1.34.0 – Schalter für drei weitere 48-h-Events nach Jona (Wunsch Lukas 30.12.2026, je 48 h mit 24 h Pause).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung ab dem Ende des Vorgängers).
-- Ranglisten: supabase-1.34.0-events.sql. Rein additiv; noch nicht eingespielt (Migration idlechurch_1_34_0_schalter_events).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:josef-2027', 'tester', 'Event Josef in Ägypten (1.34.0)',
   'Kurz-Event Josef in Ägypten (48 h, 11.1. 18 Uhr – 13.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, Ochsenkarren, Ähren, Quests mit Minispielen (Träume deuten, Kornkammer) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null),
  ('event:kana-2027', 'tester', 'Event Die Hochzeit zu Kana (1.34.0)',
   'Kurz-Event Die Hochzeit zu Kana (48 h, 14.1. 18 Uhr – 16.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, Handwagen, Trauben, Quests mit Minispielen (Krüge füllen, Tanz mit!) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null),
  ('event:rotesmeer-2027', 'tester', 'Event Durchs Rote Meer (1.34.0)',
   'Kurz-Event Durchs Rote Meer (48 h, 17.1. 18 Uhr – 19.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, Handkarren, Manna, Quests mit Minispielen (Teil das Meer!, Folge der Wolke) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
