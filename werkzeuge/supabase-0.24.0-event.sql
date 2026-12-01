-- Idle Church 0.24.0 – Weihnachts-Event „Stern über Bethlehem“: Event-Rangliste + Rangliste-Belohnungen (Wunsch Lukas).
-- Rein additiv (neue Tabellen + neue RPCs), die Live-App 0.23.x ruft sie nicht auf. NOCH NICHT ANGEWENDET –
-- vor dem Release mit Go von Lukas per apply_migration „idlechurch_0240_event“ anwenden.
-- Nur eingeloggte Spieler (Token wie beim Spielstand). Zeitgrenzen stehen auf dem Server (Tabelle idlechurch_events),
-- damit eine verstellte Geräte-Uhr nichts ändert: Sterne werden nur bis rangliste_ende angenommen (danach eingefroren),
-- Belohnungen nur zwischen rangliste_ende und ende abgeholt, je Konto einmal.
create table if not exists public.idlechurch_events (
  id text primary key,
  rangliste_ende timestamptz not null,
  ende timestamptz not null
);
alter table public.idlechurch_events enable row level security;
revoke all on public.idlechurch_events from anon, authenticated;
insert into public.idlechurch_events (id, rangliste_ende, ende)
  values ('weihnachten-2026', '2026-12-24 18:00:00+01', '2026-12-25 18:00:00+01')
  on conflict (id) do update set rangliste_ende = excluded.rangliste_ende, ende = excluded.ende;

create table if not exists public.idlechurch_event_rangliste (
  event_id text not null references public.idlechurch_events(id) on delete cascade,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  sterne double precision not null default 0 check (sterne >= 0),
  aktualisiert timestamptz not null default now(),
  abgeholt timestamptz,
  primary key (event_id, konto_id)
);
alter table public.idlechurch_event_rangliste enable row level security;
revoke all on public.idlechurch_event_rangliste from anon, authenticated;
create index if not exists idlechurch_event_rangliste_sterne on public.idlechurch_event_rangliste (event_id, sterne desc);

-- Gesammelte Sterne melden (nur steigend, höchstens alle 20 s je Konto, nur bis rangliste_ende)
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if now() >= e.rangliste_ende then return json_build_object('fehler', 'vorbei'); end if;
  if p_sterne is null or p_sterne < 0 or p_sterne = 'Infinity'::double precision or p_sterne <> p_sterne then return json_build_object('fehler', 'wert'); end if;
  insert into public.idlechurch_event_rangliste (event_id, konto_id, sterne) values (p_event, v_konto, p_sterne)
    on conflict (event_id, konto_id) do update set sterne = greatest(public.idlechurch_event_rangliste.sterne, excluded.sterne), aktualisiert = now()
    where public.idlechurch_event_rangliste.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;

-- Rangliste lesen: die besten p_anzahl und die eigene Platzierung (ohne Kennungen anderer)
create or replace function public.idlechurch_event_rangliste_lesen(p_token text, p_event text, p_anzahl integer)
 returns table (platz bigint, spitzname text, sterne double precision, ich boolean)
 language sql security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  liste as (
    select rank() over (order by r.sterne desc) as platz, k.benutzername as spitzname, r.sterne, r.konto_id
    from public.idlechurch_event_rangliste r join public.idlechurch_konten k on k.id = r.konto_id
    where r.event_id = p_event and r.sterne > 0
  )
  select l.platz, l.spitzname, l.sterne, (l.konto_id = (select id from ich)) as ich from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or l.konto_id = (select id from ich)
  order by l.platz;
$function$;

-- Eigene Belohnung: Platz (eingefroren ab rangliste_ende) und ob schon abgeholt
create or replace function public.idlechurch_event_belohnung(p_token text, p_event text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; v_platz bigint; v_abgeholt timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if now() < e.rangliste_ende then return json_build_object('fehler', 'noch_nicht'); end if;
  if now() >= e.ende then return json_build_object('fehler', 'vorbei'); end if;
  select x.platz, x.abgeholt into v_platz, v_abgeholt from (
    select r.konto_id, r.abgeholt, rank() over (order by r.sterne desc) as platz
    from public.idlechurch_event_rangliste r where r.event_id = p_event and r.sterne > 0) x where x.konto_id = v_konto;
  if v_platz is null then return json_build_object('fehler', 'nicht_dabei'); end if;
  return json_build_object('platz', v_platz, 'abgeholt', v_abgeholt is not null);
end $function$;

-- Belohnung abholen (je Konto einmal). Rückgabe { ok, platz } – die Mengen stehen in der Event-Datei der App.
create or replace function public.idlechurch_event_belohnung_abholen(p_token text, p_event text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v json := public.idlechurch_event_belohnung(p_token, p_event); v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v->>'fehler' is not null then return v; end if;
  if (v->>'abgeholt')::boolean then return json_build_object('fehler', 'abgeholt'); end if;
  update public.idlechurch_event_rangliste set abgeholt = now() where event_id = p_event and konto_id = v_konto and abgeholt is null;
  return json_build_object('ok', true, 'platz', (v->>'platz')::bigint);
end $function$;

revoke all on function public.idlechurch_event_sterne_melden(text, text, double precision) from public;
revoke all on function public.idlechurch_event_rangliste_lesen(text, text, integer) from public;
revoke all on function public.idlechurch_event_belohnung(text, text) from public;
revoke all on function public.idlechurch_event_belohnung_abholen(text, text) from public;
grant execute on function public.idlechurch_event_sterne_melden(text, text, double precision) to anon, authenticated;
grant execute on function public.idlechurch_event_rangliste_lesen(text, text, integer) to anon, authenticated;
grant execute on function public.idlechurch_event_belohnung(text, text) to anon, authenticated;
grant execute on function public.idlechurch_event_belohnung_abholen(text, text) to anon, authenticated;
