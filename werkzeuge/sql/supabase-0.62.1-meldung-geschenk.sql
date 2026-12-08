-- Idle Church 0.62.1 – Meldungen an einzelne Spieler mit Geschenk (Segen + Karten), Wunsch Lukas 08.12.2026
-- (Entschädigung nach Feedback #13). Rein additiv: zwei neue Spalten; die RPC gibt sie nur zurück, wenn der Client
-- p_mit_geschenk = true schickt (ab 0.62.1). Ältere Versionen bekommen Geschenk-Meldungen gar nicht – sonst würden sie
-- die Meldung ohne Geschenk anzeigen und als gesehen markieren (gleiches Vorgehen wie beim Bild in 0.42.0-2).
-- Das Spiel merkt sich die Meldungs-id (dauerhaft.geschenke), damit nichts doppelt ankommt. Eintragen, Beispiel:
--   insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, segen, karten)
--   select id, 'Titel', 'Text', 'OK', 50, '[{"art":"charakter","id":"jona","anzahl":5}]'::jsonb
--   from public.idlechurch_konten where benutzername = 'name';
alter table public.idlechurch_meldungen add column if not exists segen integer not null default 0
  check (segen between 0 and 100000);
alter table public.idlechurch_meldungen add column if not exists karten jsonb not null default '[]'::jsonb
  check (jsonb_typeof(karten) = 'array' and jsonb_array_length(karten) <= 20);

drop function if exists public.idlechurch_meldung_holen(text, boolean);
create or replace function public.idlechurch_meldung_holen(p_token text, p_mit_bild boolean default false, p_mit_geschenk boolean default false)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen
    where konto_id = v_konto and gesehen is null and (p_mit_bild or bild = '')
      and (p_mit_geschenk or (segen = 0 and karten = '[]'::jsonb))
    order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild,
    'segen', m.segen, 'karten', m.karten);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text, boolean, boolean) from public;
grant execute on function public.idlechurch_meldung_holen(text, boolean, boolean) to anon, authenticated;
