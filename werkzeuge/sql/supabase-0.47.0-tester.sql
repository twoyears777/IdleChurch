-- Idle Church 0.47.0 – Events vorab testen mit Tester-Konto (Wunsch Lukas). Rein additiv für ältere Versionen:
-- neue Tabelle + neue RPC; idlechurch_event_sterne_melden nimmt zusätzlich vor dem echten Start (idlechurch_events.start)
-- keine Sterne an, damit Test-Sterne nie in die Rangliste kommen. ANGEWENDET am 06.12.2026 (Go Lukas) per apply_migration „idlechurch_0470_tester“.
-- Tester eintragen:
--   insert into public.idlechurch_tester (konto_id) select id from public.idlechurch_konten where benutzername = 'name';
-- Neues Event: in idlechurch_events auch start setzen (echter Start, nicht testStart).
create table if not exists public.idlechurch_tester (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  erstellt timestamptz not null default now()
);
alter table public.idlechurch_tester enable row level security;
revoke all on public.idlechurch_tester from anon, authenticated;

-- Ist das eigene Konto Tester? → { tester: true|false } oder { fehler: 'sitzung' }
create or replace function public.idlechurch_tester_pruefen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object('tester', exists (select 1 from public.idlechurch_tester where konto_id = v_konto));
end $function$;
revoke all on function public.idlechurch_tester_pruefen(text) from public;
grant execute on function public.idlechurch_tester_pruefen(text) to anon, authenticated;

-- Sterne melden: Fassung 0.36.0 (S3) + ab 0.47.0 keine Annahme vor dem echten Start
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; r public.idlechurch_event_rangliste;
  v_h double precision; v_grenze double precision; v_sterne double precision;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if e.start is not null and now() < e.start then return json_build_object('fehler', 'nochnicht'); end if; -- ab 0.47.0
  if now() >= e.rangliste_ende then return json_build_object('fehler', 'vorbei'); end if;
  if p_sterne is null or p_sterne < 0 or p_sterne = 'Infinity'::double precision or p_sterne <> p_sterne then return json_build_object('fehler', 'wert'); end if;
  select * into r from public.idlechurch_event_rangliste where event_id = p_event and konto_id = v_konto;
  -- ab 0.36.0 (S3): höchstens 10^(6 + 0,3 × Stunden seit Event-Start) und je Meldung höchstens das 10^(2 + 0,3 × Stunden)-fache
  -- des letzten Werts (mind. 1e6). Echte Werte liegen weit darunter; Fälschungen bis 1e308 werden gekappt.
  v_h := greatest(extract(epoch from now() - coalesce(e.start, e.rangliste_ende - interval '30 days')) / 3600, 0);
  v_grenze := power(10::double precision, least(6 + 0.3 * v_h, 300));
  if r.konto_id is not null then
    v_grenze := least(v_grenze, greatest(r.sterne, 1e6) * power(10::double precision,
      least(2 + 0.3 * greatest(extract(epoch from now() - r.aktualisiert) / 3600, 0), 300)));
  end if;
  v_sterne := least(p_sterne, v_grenze);
  insert into public.idlechurch_event_rangliste (event_id, konto_id, sterne) values (p_event, v_konto, v_sterne)
    on conflict (event_id, konto_id) do update set sterne = greatest(public.idlechurch_event_rangliste.sterne, excluded.sterne), aktualisiert = now()
    where public.idlechurch_event_rangliste.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;
