-- Idle Church 1.35.0 – Einstieg neuer Spieler: anonyme Zähler (Wunsch Lukas 31.12.2026, „wie werden neue Spieler abgeholt“).
-- Nur Anzahl je Tag und Art, keine Konto-/Geräte-ID. Jedes Gerät meldet jede Art höchstens einmal, nur neue Spielstände,
-- nur wenn „Nutzungsdaten teilen“ an ist. Arten: neu, muenze, stufe, bauen, auto, quest, fertig, tag2, tag7, prestige
-- (js/inhalte/einstieg.js). Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_35_0_einstieg“,
-- braucht idlechurch_admin_konto aus supabase-0.81.0-admin.sql).

create table if not exists public.idlechurch_einstieg (
  tag date not null, art text not null, anzahl bigint not null default 0,
  primary key (tag, art)
);
create table if not exists public.idlechurch_einstieg_takt (
  minute timestamptz primary key, anzahl integer not null default 0
);
alter table public.idlechurch_einstieg enable row level security;
alter table public.idlechurch_einstieg_takt enable row level security;
revoke all on public.idlechurch_einstieg, public.idlechurch_einstieg_takt from anon, authenticated;

create or replace function public.idlechurch_einstieg_melden(p_art text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_anzahl integer;
begin
  if p_art is null or p_art not in ('neu', 'muenze', 'stufe', 'bauen', 'auto', 'quest', 'fertig', 'tag2', 'tag7', 'prestige') then
    return json_build_object('fehler', 'wert');
  end if;
  insert into public.idlechurch_einstieg_takt as t (minute, anzahl) values (date_trunc('minute', now()), 1)
    on conflict (minute) do update set anzahl = t.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 300 then return json_build_object('fehler', 'zu_oft'); end if; -- Schutz gegen Fluten
  if v_anzahl = 1 then delete from public.idlechurch_einstieg_takt where minute < now() - interval '1 day'; end if;
  insert into public.idlechurch_einstieg as s (tag, art, anzahl) values ((now() at time zone 'Europe/Berlin')::date, p_art, 1)
    on conflict (tag, art) do update set anzahl = s.anzahl + 1;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_einstieg_melden(text) from public;
grant execute on function public.idlechurch_einstieg_melden(text) to anon, authenticated;

-- Admin-Panel (Übersicht): Summen gesamt + je Tag der letzten 14 Tage. Prüft die Admin-Sitzung selbst.
create or replace function public.idlechurch_admin_einstieg(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
begin
  if public.idlechurch_admin_konto(p_token) is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object(
    'gesamt', (select coalesce(json_object_agg(art, n), '{}') from (select art, sum(anzahl)::bigint n from public.idlechurch_einstieg group by art) x),
    'tage', (select coalesce(json_agg(json_build_object('tag', tag, 'art', art, 'anzahl', anzahl) order by tag desc, art), '[]')
             from public.idlechurch_einstieg where tag > (now() at time zone 'Europe/Berlin')::date - 14));
end $function$;
revoke all on function public.idlechurch_admin_einstieg(text) from public;
grant execute on function public.idlechurch_admin_einstieg(text) to anon, authenticated;
