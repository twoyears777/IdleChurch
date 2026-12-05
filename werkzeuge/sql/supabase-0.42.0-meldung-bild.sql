-- Idle Church 0.42.0 – Meldungen an einzelne Spieler mit Bild (Wunsch Lukas). Rein additiv: neue Spalte `bild`
-- (Pfad im Spiel, z. B. 'assets/meldungen/kartoffelsalat.webp', leer = ohne Bild); die RPC gibt sie mit zurück.
-- Ältere Versionen (0.40.4–0.41.0) ignorieren das zusätzliche Feld. Eintragen, Beispiel:
--   insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, bild)
--   select id, 'Titel', 'Text', 'OK', 'assets/meldungen/bild.webp' from public.idlechurch_konten where benutzername = 'name';
alter table public.idlechurch_meldungen add column if not exists bild text not null default ''
  check (bild = '' or bild ~ '^assets/meldungen/[a-z0-9-]+\.(webp|png|jpg)$');

create or replace function public.idlechurch_meldung_holen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen where konto_id = v_konto and gesehen is null order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text) from public;
grant execute on function public.idlechurch_meldung_holen(text) to anon, authenticated;
