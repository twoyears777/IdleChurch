-- Idle Church 0.40.4 – Meldungen an einzelne Spieler (Wunsch Lukas). Angewendet am 04.12.2026 (apply_migration
-- „idlechurch_0404_meldungen“), rein additiv: neue Tabelle + zwei RPCs, ältere Versionen rufen sie nicht auf.
-- Lukas (bzw. Claude per execute_sql) trägt Meldungen direkt in die Tabelle ein; Spieler erreichen sie nur per RPC
-- und nur die eigenen (Token wie beim Spielstand). Eintragen, Beispiel:
--   insert into public.idlechurch_meldungen (konto_id, titel, text, knopf)
--   select id, 'Titel', 'Text', 'OK' from public.idlechurch_konten where benutzername = 'name';
create table if not exists public.idlechurch_meldungen (
  id bigint generated always as identity primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  titel text not null check (char_length(titel) between 1 and 80),
  text text not null check (char_length(text) between 1 and 600),
  knopf text not null default '' check (char_length(knopf) <= 40),
  erstellt timestamptz not null default now(),
  gesehen timestamptz
);
alter table public.idlechurch_meldungen enable row level security;
revoke all on public.idlechurch_meldungen from anon, authenticated;
create index if not exists idlechurch_meldungen_offen on public.idlechurch_meldungen (konto_id) where gesehen is null;

-- älteste ungesehene Meldung des eigenen Kontos → { id, titel, text, knopf } oder { keine: true } / { fehler: 'sitzung' }
create or replace function public.idlechurch_meldung_holen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen where konto_id = v_konto and gesehen is null order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text) from public;
grant execute on function public.idlechurch_meldung_holen(text) to anon, authenticated;

-- Meldung als gesehen markieren (nur eigene)
create or replace function public.idlechurch_meldung_gesehen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  update public.idlechurch_meldungen set gesehen = now() where id = p_id and konto_id = v_konto and gesehen is null;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_meldung_gesehen(text, bigint) from public;
grant execute on function public.idlechurch_meldung_gesehen(text, bigint) to anon, authenticated;
