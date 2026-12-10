-- Idle Church 0.83.0 – Spiel teilen: anonyme Zähler (Wunsch Lukas 10.12.2026).
-- Nur Anzahl je Tag und Art, keine Konto-/Geräte-ID. Arten: geteilt (Teilen-Menü abgeschlossen), kopiert (Link kopiert),
-- geoeffnet (Spiel über ?von=teilen gestartet, 1× je Gerät), konto (danach neues Konto registriert, 1× je Gerät).
-- Das Spiel meldet nur, wenn „Nutzungsdaten teilen“ an ist. Rein additiv; vor dem Push auf main ausführen
-- (nach supabase-0.81.0-admin.sql, braucht idlechurch_admin_konto).

create table if not exists public.idlechurch_teilen (
  tag date not null, art text not null, anzahl bigint not null default 0,
  primary key (tag, art)
);
create table if not exists public.idlechurch_teilen_takt (
  minute timestamptz primary key, anzahl integer not null default 0
);
alter table public.idlechurch_teilen enable row level security;
alter table public.idlechurch_teilen_takt enable row level security;
revoke all on public.idlechurch_teilen, public.idlechurch_teilen_takt from anon, authenticated;

create or replace function public.idlechurch_teilen_melden(p_art text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_anzahl integer;
begin
  if p_art is null or p_art not in ('geteilt', 'kopiert', 'geoeffnet', 'konto') then return json_build_object('fehler', 'wert'); end if;
  insert into public.idlechurch_teilen_takt as t (minute, anzahl) values (date_trunc('minute', now()), 1)
    on conflict (minute) do update set anzahl = t.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 120 then return json_build_object('fehler', 'zu_oft'); end if; -- Schutz gegen Fluten
  if v_anzahl = 1 then delete from public.idlechurch_teilen_takt where minute < now() - interval '1 day'; end if;
  insert into public.idlechurch_teilen as s (tag, art, anzahl) values ((now() at time zone 'Europe/Berlin')::date, p_art, 1)
    on conflict (tag, art) do update set anzahl = s.anzahl + 1;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_teilen_melden(text) from public;
grant execute on function public.idlechurch_teilen_melden(text) to anon, authenticated;

-- Admin-Panel (Übersicht): Summen gesamt + je Tag der letzten 14 Tage. Prüft die Admin-Sitzung selbst.
create or replace function public.idlechurch_admin_teilen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
begin
  if public.idlechurch_admin_konto(p_token) is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object(
    'gesamt', (select coalesce(json_object_agg(art, n), '{}') from (select art, sum(anzahl)::bigint n from public.idlechurch_teilen group by art) x),
    'tage', (select coalesce(json_agg(json_build_object('tag', tag, 'art', art, 'anzahl', anzahl) order by tag desc, art), '[]')
             from public.idlechurch_teilen where tag > (now() at time zone 'Europe/Berlin')::date - 14));
end $function$;
revoke all on function public.idlechurch_admin_teilen(text) from public;
grant execute on function public.idlechurch_admin_teilen(text) to anon, authenticated;
