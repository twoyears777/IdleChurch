-- 1.17.0 (21.12.2026): Absturz-Melder (Performance- und Stabilitäts-Update, Go Lukas: „9 ja unbedingt“).
-- Das Spiel meldet anonym (ohne Konto, ohne Geräte-ID, ohne IP) automatisch:
--   art 'absturz' – die App wurde beim letzten Mal hart beendet, während sie sichtbar war (iOS beendet den Tab z. B. bei
--                   vollem Speicher: „Auf … ist wiederholt ein Problem aufgetreten“); gemeldet beim nächsten Start
--   art 'fehler'  – ein JavaScript-Fehler zur Laufzeit (window error / unhandledrejection)
--   art 'haenger' – der Hauptthread stand mehrere Sekunden still, während die App sichtbar war
-- Nur wenn „Nutzungsdaten“ in den Einstellungen an sind (wie die anonymen Nutzungsdaten). Client: js/system/absturz.js.
-- Nur über die Funktion erreichbar (RLS an, keine Policies), Eingaben gekürzt, Rate-Limit gesamt pro Minute,
-- Einträge älter als 30 Tage werden gelöscht. Admin-Panel: Reiter „Fehler“ (RPC idlechurch_admin_fehler).

create table if not exists public.idlechurch_fehler (
  id bigint generated always as identity primary key,
  zeit timestamptz not null default now(),
  art text not null,
  version text not null,
  geraet text not null default '',
  ansicht text not null default '',
  verlauf text not null default '',
  meldung text not null default '',
  quelle text not null default '',
  stapel text not null default '',
  laufzeit_sek integer not null default 0,
  anzahl integer not null default 1
);
create index if not exists idlechurch_fehler_zeit on public.idlechurch_fehler (zeit desc);
create table if not exists public.idlechurch_fehler_takt (minute timestamptz primary key, anzahl integer not null default 0);
alter table public.idlechurch_fehler enable row level security;
alter table public.idlechurch_fehler_takt enable row level security;
revoke all on public.idlechurch_fehler, public.idlechurch_fehler_takt from anon, authenticated;

create or replace function public.idlechurch_fehler_melden(
  p_art text, p_version text, p_geraet text, p_ansicht text, p_verlauf text,
  p_meldung text, p_quelle text, p_stapel text, p_laufzeit_sek integer, p_anzahl integer)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_min timestamptz := date_trunc('minute', now()); v_anzahl integer;
begin
  if p_art is null or p_art not in ('absturz', 'fehler', 'haenger') then return json_build_object('fehler', 'wert'); end if;
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[0-9]{1,3})?$' then return json_build_object('fehler', 'wert'); end if;
  -- Rate-Limit gesamt: höchstens 120 Meldungen pro Minute (Schutz der Tabelle, keine Geräte-Zuordnung)
  insert into public.idlechurch_fehler_takt (minute, anzahl) values (v_min, 1)
    on conflict (minute) do update set anzahl = public.idlechurch_fehler_takt.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 120 then return json_build_object('fehler', 'takt'); end if;
  delete from public.idlechurch_fehler_takt where minute < v_min - interval '10 minutes';
  insert into public.idlechurch_fehler (art, version, geraet, ansicht, verlauf, meldung, quelle, stapel, laufzeit_sek, anzahl)
  values (p_art, p_version, left(coalesce(p_geraet, ''), 300), left(coalesce(p_ansicht, ''), 80), left(coalesce(p_verlauf, ''), 400),
    left(coalesce(p_meldung, ''), 400), left(coalesce(p_quelle, ''), 200), left(coalesce(p_stapel, ''), 1500),
    greatest(0, least(coalesce(p_laufzeit_sek, 0), 10000000)), greatest(1, least(coalesce(p_anzahl, 1), 1000)));
  delete from public.idlechurch_fehler where zeit < now() - interval '30 days';
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_fehler_melden(text, text, text, text, text, text, text, text, integer, integer) from public;
grant execute on function public.idlechurch_fehler_melden(text, text, text, text, text, text, text, text, integer, integer) to anon, authenticated;

-- Admin: Meldungen der letzten p_tage Tage (höchstens 500, neueste zuerst) + Zählung je Tag/Art und je Version/Art
create or replace function public.idlechurch_admin_fehler(p_token text, p_tage integer)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_ab timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_tage, 7), 30)));
begin
  if public.idlechurch_admin_konto(p_token) is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object(
    'liste', (select coalesce(json_agg(x order by x.zeit desc), '[]') from (
      select id, zeit, art, version, geraet, ansicht, verlauf, meldung, quelle, stapel, laufzeit_sek, anzahl
      from public.idlechurch_fehler where zeit >= v_ab order by zeit desc limit 500) x),
    'tage', (select coalesce(json_agg(t order by t.tag desc, t.art), '[]') from (
      select (zeit at time zone 'Europe/Berlin')::date tag, art, sum(anzahl)::int anzahl
      from public.idlechurch_fehler where zeit >= v_ab group by 1, 2) t),
    'versionen', (select coalesce(json_agg(v order by v.version desc, v.art), '[]') from (
      select version, art, sum(anzahl)::int anzahl from public.idlechurch_fehler where zeit >= v_ab group by 1, 2) v));
end $function$;
revoke all on function public.idlechurch_admin_fehler(text, integer) from public;
grant execute on function public.idlechurch_admin_fehler(text, integer) to anon, authenticated;
