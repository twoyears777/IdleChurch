-- Idle Church 1.19.0 – Freunde einladen (Wunsch Lukas 21.12.2026), Schalter 'werben'.
-- Wer ein Konto hat, kann Freunde einladen (Link mit ?freund=<Benutzername> oder der Freund tippt den Namen beim
-- Konto-Erstellen ein). Der Server merkt sich je geworbenem Konto genau einen Werber.
--   Freund: 100 Segen zum Start + eine zufällige epische Karte nach 10 Prestiges (gibt das Spiel, der Server lässt es je einmal zu)
--   Werber: 30 Segen je Prestige des Freundes, höchstens 10 Prestiges = 300 Segen je Freund; beliebig viele Freunde
-- Dieselben Zahlen stehen in js/inhalte/werben.js. Die Prestige-Zahl kommt aus idlechurch_konten.prestige (Spielstand im Konto,
-- Tempo-Sperre ab 1.5.5). Gezählt wird ab dem Stand beim Eintragen (basis) – wer schon gespielt hat, bringt nichts Altes mit.
-- Schutz: nur neue Konten (höchstens 3 Tage alt), je Konto ein Werber, nicht man selbst, nicht gegenseitig.
-- Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_19_0_werben“).

create table if not exists public.idlechurch_werbungen (
  freund_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  werber_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  basis integer not null default 0 check (basis >= 0),
  abgeholt integer not null default 0 check (abgeholt between 0 and 10),
  karte boolean not null default false,
  erstellt timestamptz not null default now(),
  check (freund_id <> werber_id)
);
create index if not exists idlechurch_werbungen_werber on public.idlechurch_werbungen (werber_id);
alter table public.idlechurch_werbungen enable row level security;
revoke all on public.idlechurch_werbungen from anon, authenticated;

-- Freund trägt seinen Werber ein. p_prestige = Prestige auf dem Gerät (zählt als Startpunkt, falls höher als im Konto).
-- → { ok, werber } | { fehler: 'sitzung' | 'unbekannt' | 'selbst' | 'schon' | 'zu_alt' }
create or replace function public.idlechurch_werben_eintragen(p_token text, p_werber text, p_prestige integer default 0)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_werber uuid; v_name text; v_erstellt timestamptz; v_prestige integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if exists (select 1 from public.idlechurch_werbungen where freund_id = v_konto) then return json_build_object('fehler', 'schon'); end if;
  select erstellt, coalesce(prestige, 0) into v_erstellt, v_prestige from public.idlechurch_konten where id = v_konto;
  if v_erstellt < now() - interval '3 days' then return json_build_object('fehler', 'zu_alt'); end if;
  select id, benutzername into v_werber, v_name from public.idlechurch_konten
    where lower(benutzername) = lower(btrim(coalesce(p_werber, ''))) limit 1;
  if v_werber is null then return json_build_object('fehler', 'unbekannt'); end if;
  if v_werber = v_konto then return json_build_object('fehler', 'selbst'); end if;
  -- nicht gegenseitig: wer mich geworben hat, kann nicht von mir geworben sein
  if exists (select 1 from public.idlechurch_werbungen where freund_id = v_werber and werber_id = v_konto) then
    return json_build_object('fehler', 'selbst');
  end if;
  insert into public.idlechurch_werbungen (freund_id, werber_id, basis)
    values (v_konto, v_werber, greatest(v_prestige, least(greatest(coalesce(p_prestige, 0), 0), 1000000)))
    on conflict (freund_id) do nothing;
  if not found then return json_build_object('fehler', 'schon'); end if;
  return json_build_object('ok', true, 'werber', v_name);
end $function$;
revoke all on function public.idlechurch_werben_eintragen(text, text, integer) from public;
grant execute on function public.idlechurch_werben_eintragen(text, text, integer) to anon, authenticated;

-- Stand fürs Fenster „Freunde einladen“.
-- → { freunde: [{ name, prestige (0–10), abgeholt (0–10) }], von: { name, prestige, karte } | null, eintragen: true/false }
create or replace function public.idlechurch_werben_stand(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_freunde json; v_von json; v_neu boolean;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select coalesce(json_agg(json_build_object('name', k.benutzername,
      'prestige', least(10, greatest(0, coalesce(k.prestige, 0) - w.basis)), 'abgeholt', w.abgeholt) order by w.erstellt), '[]'::json)
    into v_freunde
    from public.idlechurch_werbungen w join public.idlechurch_konten k on k.id = w.freund_id
    where w.werber_id = v_konto;
  select json_build_object('name', k.benutzername,
      'prestige', least(10, greatest(0, coalesce(ich.prestige, 0) - w.basis)), 'karte', w.karte)
    into v_von
    from public.idlechurch_werbungen w join public.idlechurch_konten k on k.id = w.werber_id
      join public.idlechurch_konten ich on ich.id = w.freund_id
    where w.freund_id = v_konto;
  select erstellt >= now() - interval '3 days' into v_neu from public.idlechurch_konten where id = v_konto;
  return json_build_object('freunde', v_freunde, 'von', v_von, 'eintragen', v_von is null and coalesce(v_neu, false));
end $function$;
revoke all on function public.idlechurch_werben_stand(text) from public;
grant execute on function public.idlechurch_werben_stand(text) to anon, authenticated;

-- Werber holt ab: alle Prestiges seiner Freunde, die noch nicht abgeholt sind (je Freund höchstens 10).
-- → { ok, prestiges } (0 = nichts offen); das Spiel schreibt prestiges × 30 Segen gut
create or replace function public.idlechurch_werben_abholen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_summe integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  with offen as (
    select w.freund_id, w.abgeholt as alt, least(10, greatest(0, coalesce(k.prestige, 0) - w.basis)) as neu
    from public.idlechurch_werbungen w join public.idlechurch_konten k on k.id = w.freund_id
    where w.werber_id = v_konto
    for update of w
  ), gesetzt as (
    update public.idlechurch_werbungen w set abgeholt = o.neu
    from offen o where w.freund_id = o.freund_id and o.neu > o.alt
    returning o.neu - o.alt as mehr
  )
  select coalesce(sum(mehr), 0)::integer into v_summe from gesetzt;
  return json_build_object('ok', true, 'prestiges', v_summe);
end $function$;
revoke all on function public.idlechurch_werben_abholen(text) from public;
grant execute on function public.idlechurch_werben_abholen(text) to anon, authenticated;

-- Freund holt seine epische Karte (nach 10 Prestiges seit dem Eintragen), nur einmal je Konto.
-- → { ok } | { schon } | { fehler: 'sitzung' | 'keine' | 'zu_frueh' }
create or replace function public.idlechurch_werben_karte(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_karte boolean; v_stand integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select w.karte, coalesce(k.prestige, 0) - w.basis into v_karte, v_stand
    from public.idlechurch_werbungen w join public.idlechurch_konten k on k.id = w.freund_id
    where w.freund_id = v_konto for update of w;
  if not found then return json_build_object('fehler', 'keine'); end if;
  if v_karte then return json_build_object('schon', true); end if;
  if v_stand < 10 then return json_build_object('fehler', 'zu_frueh'); end if;
  update public.idlechurch_werbungen set karte = true where freund_id = v_konto;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_werben_karte(text) from public;
grant execute on function public.idlechurch_werben_karte(text) to anon, authenticated;
