// Werkzeug (ab 0.66.0): SQL-Zeile für die Event-Rangliste aus der Event-Datei erzeugen (für neue und wiederholte Events).
// Aufruf: node werkzeuge/event-sql.mjs rave-2027 → Ausgabe in Supabase (SQL-Editor oder Claude) ausführen.
import { eventFuer } from '../js/inhalte/events/index.js';

const id = process.argv[2];
const e = id && eventFuer(id);
if (!e) { console.error(`Event „${id || ''}“ nicht gefunden (js/inhalte/events/index.js).`); process.exit(1); }
console.log(`-- Idle Church: Event „${e.id}“${e.vorlage ? ` (Wiederholung von ${e.vorlage})` : ''} für die Rangliste
insert into public.idlechurch_events (id, start, rangliste_ende, ende, belohnung_bis)
  values ('${e.id}', '${e.start}', '${e.ranglisteEnde || e.ende}', '${e.ende}', '${e.belohnungBis}')
  on conflict (id) do update set start = excluded.start, rangliste_ende = excluded.rangliste_ende, ende = excluded.ende,
    belohnung_bis = excluded.belohnung_bis;`);
