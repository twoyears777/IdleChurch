-- Idle Church 1.43.0 – „Dein eigenes Mini-Spiel“ (Wunsch Lukas 02.01.2027): Spieler schicken Ideen für Minispiele, geht eine live,
-- bekommt das Konto einmal 500 Segen als Meldung. Rein additiv; vor dem Push auf main ausführen (Migration
-- „idlechurch_1_43_0_spielideen“, braucht idlechurch_admin_konto, idlechurch_konto_von und idlechurch_meldungen).
-- 1000 Zeichen, 3 je 24 h und 500 Segen stehen auch in js/inhalte/regeln.js → spielidee.

create table if not exists public.idlechurch_spielideen (
  id bigint generated always as identity primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 1000),
  name_ok boolean not null default false, -- darf der Benutzername im Minispiel stehen?
  version text not null default '' check (char_length(version) <= 20),
  status text not null default 'offen' check (status in ('offen', 'gemerkt', 'abgelehnt', 'live')),
  notiz text not null default '' check (char_length(notiz) <= 500),
  erstellt timestamptz not null default now(),
  belohnt timestamptz
);
create index if not exists idlechurch_spielideen_konto on public.idlechurch_spielideen (konto_id, erstellt);
alter table public.idlechurch_spielideen enable row level security;
revoke all on public.idlechurch_spielideen from anon, authenticated;

create or replace function public.idlechurch_spielidee_senden(p_token text, p_text text, p_name_ok boolean, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_text text := btrim(coalesce(p_text, ''), E' \n\r\t');
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if char_length(v_text) < 1 or char_length(v_text) > 1000 then return json_build_object('fehler', 'text'); end if;
  perform 1 from public.idlechurch_konten where id = v_konto for update; -- zwei Sendungen gleichzeitig zählen nacheinander
  if (select count(*) from public.idlechurch_spielideen where konto_id = v_konto and erstellt > now() - interval '24 hours') >= 3 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_spielideen (konto_id, text, name_ok, version)
    values (v_konto, v_text, coalesce(p_name_ok, false), left(coalesce(p_version, ''), 20));
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_spielidee_senden(text, text, boolean, text) from public;
grant execute on function public.idlechurch_spielidee_senden(text, text, boolean, text) to anon, authenticated;

-- Admin-Panel: 'zahl' → { offen }, 'liste' { status } → [...], 'setzen' { id, status?, notiz? }, 'live' { id } = 500 Segen, nur einmal
create or replace function public.idlechurch_admin_spielideen(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_id bigint; v_konto uuid; v_name text; v_status text;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_aktion = 'zahl' then
    return json_build_object('offen', (select count(*) from public.idlechurch_spielideen where status = 'offen'));
  elsif p_aktion = 'liste' then
    return (select coalesce(json_agg(x order by x.id desc), '[]'::json) from (
      select s.id, s.konto_id as konto, k.benutzername as name, s.text, s.name_ok, s.version, s.status, s.notiz, s.erstellt, s.belohnt
      from public.idlechurch_spielideen s join public.idlechurch_konten k on k.id = s.konto_id
      where coalesce(d ->> 'status', '') in ('', s.status) order by s.id desc limit 300) x);
  end if;

  if jsonb_typeof(d -> 'id') is distinct from 'number' then return json_build_object('fehler', 'ungueltig'); end if;
  v_id := (d ->> 'id')::bigint;
  select s.konto_id, k.benutzername, s.status into v_konto, v_name, v_status
    from public.idlechurch_spielideen s join public.idlechurch_konten k on k.id = s.konto_id where s.id = v_id for update of s;
  if v_konto is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  if p_aktion = 'setzen' then
    -- 'live' geht nur über die eigene Aktion, und was live ist, bleibt live
    if d ? 'status' and (v_status = 'live' or coalesce(d ->> 'status', '') not in ('offen', 'gemerkt', 'abgelehnt')) then
      return json_build_object('fehler', 'ungueltig'); end if;
    if char_length(coalesce(d ->> 'notiz', '')) > 500 then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_spielideen set status = coalesce(d ->> 'status', status), notiz = coalesce(d ->> 'notiz', notiz) where id = v_id;
  elsif p_aktion = 'live' then
    update public.idlechurch_spielideen set status = 'live', belohnt = now() where id = v_id and belohnt is null;
    if not found then return json_build_object('fehler', 'schon_belohnt'); end if;
    insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, segen)
      values (v_konto, 'Deine Idee ist im Spiel!', 'Dein Minispiel ist jetzt live in IdleChurch. Danke für deine Idee! Hier sind deine 500 Segen.', 'Juhu!', 500);
  else
    return json_build_object('fehler', 'unbekannt');
  end if;
  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten) values (v_admin, 'spielidee_' || p_aktion, v_name, d);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_admin_spielideen(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin_spielideen(text, text, jsonb) to anon, authenticated;
