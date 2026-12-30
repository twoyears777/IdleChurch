-- Idle Church 1.33.0 – Schalter für die drei neuen 48-h-Events (Wunsch Lukas 30.12.2026, je 48 h mit 24 h Pause nach Babel).
-- Erst nur für Tester (Lukas testet sofort), dann im Admin-Panel für alle freigeben (Ankündigung ab dem Ende des Vorgängers, ab 1.34.0).
-- Ranglisten: supabase-1.33.0-events.sql. Rein additiv; noch nicht eingespielt (Migration idlechurch_1_33_0_schalter_events).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('event:david-2027', 'tester', 'Event David gegen Goliath (1.33.0)',
   'Kurz-Event David gegen Goliath (48 h, 2.1. 18 Uhr – 4.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, Esel, Kieseln, Quests mit Minispielen (Schleuder, Schafe treiben) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null),
  ('event:speisung-2027', 'tester', 'Event Die Speisung der 5000 (1.33.0)',
   'Kurz-Event Die Speisung der 5000 (48 h, 5.1. 18 Uhr – 7.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, Fischerboot, Broten, Quests mit Minispielen (Brot brechen, Alle satt!) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null),
  ('event:jona-2027', 'tester', 'Event Jona und der große Fisch (1.33.0)',
   'Kurz-Event Jona und der große Fisch (48 h, 8.1. 18 Uhr – 10.1. 18 Uhr): Event-Knopf mit Ankündigung 24 h vorher (ab dem Ende des Vorgängers), eigener Event-Lauf mit 6 Ministries, kleinem Wal, Fischen, Quests mit Minispielen (Ladung über Bord!, Tauch ab!) und Rangliste (Platz 1–3 zusätzlich 3/2/1 zufällige epische Karten). Aus: Knopf, Ankündigung und Event verschwinden.', null)
on conflict (name) do nothing;
