-- 0.97.1: koop_woche + koop_wochenpreise volatile (stable = read-only → konto_von schreibt → PostgREST 405), Migration idlechurch_0_97_1_koop_woche_volatile
-- Idle Church 0.97.0: Koop-Wochenrangliste mit Belohnung (Wunsch Lukas 12.12.2026: „mach die wöchentlich … endet morgen abend
-- um Mitternacht … man bekommt die jeweils beste Belohnung, nicht alle, wenn man mehrmals in der Rangliste steht … vergeben
-- Sonntag abend um Mitternacht“; Auswahl Lukas: 4 Wochen abholbar, Tab „Diese Woche | Bestzeit“).
-- Beim Release VOR dem Push einspielen (rein additiv, alte Handys nutzen weiter idlechurch_koop_bestzeiten).
--  1. Woche = Montag 00:00 bis Sonntag 24:00 deutscher Zeit; zählt der Sieg (ende) in der Woche, schnellster Sieg je Team auf Karte 2.
--  2. idlechurch_koop_woche(token, anzahl): laufende Woche → { bis (ms), liste: [{ platz, spieler_a, spieler_b, ms, ich }] }.
--  3. Belohnung: nach Sonntag 24:00 je Konto der BESTE Platz der Woche (≤ 10), 4 Wochen lang abholbar, je Woche einmal
--     (Tabelle idlechurch_koop_wochenpreis). Was es gibt, steht im Spiel (js/inhalte/koop.js KOOP.wochenBelohnungen).

create table if not exists public.idlechurch_koop_wochenpreis (
  konto uuid not null references public.idlechurch_konten (id) on delete cascade,
  woche date not null,
  platz integer not null,
  abgeholt timestamptz not null default now(),
  primary key (konto, woche)
);
alter table public.idlechurch_koop_wochenpreis enable row level security; -- nur über die RPCs

-- Montag 00:00 (deutsche Zeit) der Woche, in der t liegt
create or replace function public.idlechurch_koop_wochenbeginn(t timestamptz)
 returns timestamptz language sql stable set search_path to ''
as $function$
  select (date_trunc('week', t at time zone 'Europe/Berlin')) at time zone 'Europe/Berlin';
$function$;

-- Rangliste einer Woche (p_beginn = Montag 00:00): je Team der schnellste Sieg, Platz mit rank() (gleich schnell = gleicher Platz)
create or replace function public.idlechurch_koop_wochenliste(p_beginn timestamptz)
 returns table (platz bigint, x uuid, y uuid, a text, b text, ms bigint)
 language sql stable set search_path to ''
as $function$
  with laeufe as (
    select least(k.konto_a, k.konto_b) as x, greatest(k.konto_a, k.konto_b) as y,
      (extract(epoch from k.ende - k.gestartet) * 1000)::bigint as ms
    from public.idlechurch_koop k
    where k.karte = 2 and k.status = 'gewonnen' and k.gestartet is not null and k.ende > k.gestartet
      and k.ende >= p_beginn and k.ende < p_beginn + interval '7 days'
  ),
  teams as (select l.x, l.y, min(l.ms) as ms from laeufe l group by l.x, l.y)
  select rank() over (order by t.ms), t.x, t.y, ka.benutzername, kb.benutzername, t.ms
  from teams t join public.idlechurch_konten ka on ka.id = t.x join public.idlechurch_konten kb on kb.id = t.y
  where not coalesce(ka.aus_rangliste, false) and not coalesce(kb.aus_rangliste, false);
$function$;

-- Laufende Woche: die besten p_anzahl Teams und das eigene, dazu das Ende der Woche (ms)
create or replace function public.idlechurch_koop_woche(p_token text, p_anzahl integer)
 returns json language plpgsql volatile security definer set search_path to ''
as $function$
declare v_ich uuid := public.idlechurch_konto_von(p_token); v_beginn timestamptz := public.idlechurch_koop_wochenbeginn(now());
begin
  return json_build_object(
    'bis', (extract(epoch from v_beginn + interval '7 days') * 1000)::bigint,
    'liste', coalesce((select json_agg(json_build_object('platz', l.platz, 'spieler_a', l.a, 'spieler_b', l.b, 'ms', l.ms,
        'ich', coalesce(v_ich in (l.x, l.y), false)) order by l.platz, l.ms)
      from public.idlechurch_koop_wochenliste(v_beginn) l
      where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or v_ich in (l.x, l.y)), '[]'::json));
end $function$;

-- Bester Platz eines Kontos in der Woche ab p_beginn (null = nicht in der Liste)
create or replace function public.idlechurch_koop_wochenplatz(p_konto uuid, p_beginn timestamptz)
 returns integer language sql stable set search_path to ''
as $function$
  select min(l.platz)::integer from public.idlechurch_koop_wochenliste(p_beginn) l where p_konto in (l.x, l.y);
$function$;

-- Offene Belohnungen: die letzten 4 abgeschlossenen Wochen mit Platz 1–10, noch nicht abgeholt → [{ woche: 'JJJJ-MM-TT', platz }]
create or replace function public.idlechurch_koop_wochenpreise(p_token text)
 returns json language plpgsql volatile security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_jetzt timestamptz := public.idlechurch_koop_wochenbeginn(now());
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object('ok', true, 'offen', coalesce((
    select json_agg(json_build_object('woche', to_char(w.beginn at time zone 'Europe/Berlin', 'YYYY-MM-DD'), 'platz', w.platz) order by w.beginn)
    from (select g.beginn, public.idlechurch_koop_wochenplatz(v_konto, g.beginn) as platz
          from (select v_jetzt - make_interval(days => 7 * n) as beginn from generate_series(1, 4) n) g) w
    where w.platz between 1 and 10
      and not exists (select 1 from public.idlechurch_koop_wochenpreis p
        where p.konto = v_konto and p.woche = (w.beginn at time zone 'Europe/Berlin')::date)), '[]'::json));
end $function$;

-- Abholen (je Konto und Woche einmal) → { ok, platz } | { fehler: 'sitzung' | 'woche' | 'platz' | 'abgeholt' }
create or replace function public.idlechurch_koop_wochenpreis_abholen(p_token text, p_woche date)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_beginn timestamptz; v_platz integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_woche is null then return json_build_object('fehler', 'woche'); end if;
  v_beginn := p_woche::timestamp at time zone 'Europe/Berlin';
  -- nur abgeschlossene Wochen der letzten 4, und nur ein Montag
  if v_beginn <> public.idlechurch_koop_wochenbeginn(v_beginn)
     or v_beginn >= public.idlechurch_koop_wochenbeginn(now())
     or v_beginn < public.idlechurch_koop_wochenbeginn(now()) - interval '28 days' then
    return json_build_object('fehler', 'woche'); end if;
  if exists (select 1 from public.idlechurch_koop_wochenpreis where konto = v_konto and woche = p_woche) then
    return json_build_object('fehler', 'abgeholt'); end if;
  v_platz := public.idlechurch_koop_wochenplatz(v_konto, v_beginn);
  if v_platz is null or v_platz > 10 then return json_build_object('fehler', 'platz'); end if;
  insert into public.idlechurch_koop_wochenpreis (konto, woche, platz) values (v_konto, p_woche, v_platz)
    on conflict (konto, woche) do nothing;
  if not found then return json_build_object('fehler', 'abgeholt'); end if;
  return json_build_object('ok', true, 'platz', v_platz);
end $function$;

-- Rechte: nur die RPCs sind öffentlich, die Hilfsfunktionen nicht
revoke all on table public.idlechurch_koop_wochenpreis from public, anon, authenticated;
revoke all on function public.idlechurch_koop_wochenbeginn(timestamptz) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_wochenliste(timestamptz) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_wochenplatz(uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_woche(text, integer) from public;
revoke all on function public.idlechurch_koop_wochenpreise(text) from public;
revoke all on function public.idlechurch_koop_wochenpreis_abholen(text, date) from public;
grant execute on function public.idlechurch_koop_woche(text, integer) to anon, authenticated;
grant execute on function public.idlechurch_koop_wochenpreise(text) to anon, authenticated;
grant execute on function public.idlechurch_koop_wochenpreis_abholen(text, date) to anon, authenticated;
