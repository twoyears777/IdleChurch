-- Idle Church 1.44.0 – Minispiel „Salomos Tempel“ (Wunsch Lukas 02.01.2027): Online-Rangliste (Schalter: supabase-1.44.0-schalter-tempel.sql).
-- Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_44_0_tempel“).
-- Zugriff nur über RPCs (RLS ohne Policies). Gespeichert wird je Konto nur der beste Wert.
create table if not exists public.idlechurch_tempel (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  punkte integer not null default 0,
  aktualisiert timestamptz not null default now()
);
alter table public.idlechurch_tempel enable row level security;
revoke all on public.idlechurch_tempel from anon, authenticated;

-- Eigene Punkte melden: nur eingeloggt, höchster Wert bleibt, höchstens eine Änderung alle 20 Sekunden.
-- Höchstwert = TEMPEL.punkteMax (js/inhalte/tempel.js)
create or replace function public.idlechurch_tempel_melden(p_token text, p_punkte integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_punkte is null or p_punkte < 1 or p_punkte > 300000 then return json_build_object('fehler', 'wert'); end if;
  insert into public.idlechurch_tempel (konto_id, punkte) values (v_konto, p_punkte)
    on conflict (konto_id) do update set punkte = greatest(public.idlechurch_tempel.punkte, excluded.punkte), aktualisiert = now()
    where public.idlechurch_tempel.aktualisiert < now() - interval '20 seconds';
  if not found then return json_build_object('fehler', 'zu_frueh'); end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_tempel_melden(text, integer) from public;
grant execute on function public.idlechurch_tempel_melden(text, integer) to anon, authenticated;

create or replace function public.idlechurch_tempel_rangliste(p_token text, p_anzahl integer)
 returns table(platz bigint, spitzname text, punkte integer, ich boolean)
 language sql volatile security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  liste as (
    select rank() over (order by t.punkte desc) as platz, k.benutzername as spitzname, t.punkte, t.konto_id
    from public.idlechurch_tempel t join public.idlechurch_konten k on k.id = t.konto_id
    where t.punkte > 0 and not k.aus_rangliste
  )
  select l.platz, l.spitzname, l.punkte, coalesce(l.konto_id = (select id from ich), false) as ich from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 20), 1), 100) or l.konto_id = (select id from ich)
  order by l.platz, l.spitzname;
$function$;
revoke all on function public.idlechurch_tempel_rangliste(text, integer) from public;
grant execute on function public.idlechurch_tempel_rangliste(text, integer) to anon, authenticated;
