-- Idle Church 1.15.0 – Minispiel „Himmelfahrt“ (Wunsch Lukas 21.12.2026): Online-Rangliste (Schalter: supabase-1.15.0-schalter-himmelfahrt.sql).
-- Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_15_0_himmelfahrt“).
-- Zugriff wie überall nur über RPCs (RLS ohne Policies). Gespeichert wird je Konto nur die beste Höhe (Meter).

create table if not exists public.idlechurch_himmelfahrt (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  hoehe integer not null default 0,
  aktualisiert timestamptz not null default now()
);
alter table public.idlechurch_himmelfahrt enable row level security;
revoke all on public.idlechurch_himmelfahrt from anon, authenticated;

-- Eigene Höhe melden: nur eingeloggt, der Server behält den höchsten Wert.
-- Schutz: Wert muss ganz und plausibel sein (höchstens 1.000.000 m), höchstens eine Änderung alle 20 Sekunden.
create or replace function public.idlechurch_himmelfahrt_melden(p_token text, p_hoehe integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_hoehe is null or p_hoehe < 1 or p_hoehe > 1000000 then return json_build_object('fehler', 'wert'); end if;
  insert into public.idlechurch_himmelfahrt (konto_id, hoehe) values (v_konto, p_hoehe)
    on conflict (konto_id) do update set hoehe = greatest(public.idlechurch_himmelfahrt.hoehe, excluded.hoehe), aktualisiert = now()
    where public.idlechurch_himmelfahrt.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_himmelfahrt_melden(text, integer) from public;
grant execute on function public.idlechurch_himmelfahrt_melden(text, integer) to anon, authenticated;

-- Rangliste lesen: die besten N und der eigene Platz (ohne Kennungen anderer); ausgeschlossene Konten fehlen.
create or replace function public.idlechurch_himmelfahrt_rangliste(p_token text, p_anzahl integer)
 returns table(platz bigint, spitzname text, hoehe integer, ich boolean)
 language sql volatile security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  liste as (
    select rank() over (order by h.hoehe desc) as platz, k.benutzername as spitzname, h.hoehe, h.konto_id
    from public.idlechurch_himmelfahrt h join public.idlechurch_konten k on k.id = h.konto_id
    where h.hoehe > 0 and not k.aus_rangliste
  )
  select l.platz, l.spitzname, l.hoehe, coalesce(l.konto_id = (select id from ich), false) as ich from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 20), 1), 100) or l.konto_id = (select id from ich)
  order by l.platz, l.spitzname;
$function$;
revoke all on function public.idlechurch_himmelfahrt_rangliste(text, integer) from public;
grant execute on function public.idlechurch_himmelfahrt_rangliste(text, integer) to anon, authenticated;
