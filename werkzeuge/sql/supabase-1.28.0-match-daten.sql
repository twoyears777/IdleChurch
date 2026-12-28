-- 1.28.0 (28.12.2026): DESERT – wer hat mit wem gespielt (Wunsch Lukas), fürs Admin-Panel (Reiter „DESERT“).
-- Jedes Handy mit Konto meldet seine Runde zweimal: beim „Los!“ und am Ende (js/system/matchmeldung.js). Alle Meldungen mit derselben
-- Kennung (mit Freunden: Raumcode + Nummer der Runde) landen in einer Runde. Wer ohne Konto mitspielt, steht mit seinem Namen da (konto_id leer = Gast).
-- Testphase: läuft auch ohne „Nutzungsdaten teilen“ (Entscheidung Lukas), dafür steht ein Hinweis auf der Startseite der Live-Matches.
-- Alles hängt am Schalter „matchdaten“: aus = kein Hinweis, die Handys melden nichts, und der Server nimmt nichts mehr an.
-- Gelöscht wird nach 90 Tagen (pg_cron) und zusammen mit dem Konto. Gehört zu Abschnitt 11 der Datenschutzerklärung.
-- Rein additiv; mit dem Release ausführen (Migration „idlechurch_1_28_0_match_daten“), dazu der Schalter: supabase-1.28.0-schalter-matchdaten.sql.

create table if not exists public.idlechurch_match_runden (
  id bigint generated always as identity primary key,
  kennung text not null unique,
  zeit timestamptz not null default now(),
  art text not null check (art in ('bots', 'freunde')),
  version text not null default '',
  sek integer
);
create index if not exists idlechurch_match_runden_zeit on public.idlechurch_match_runden (zeit desc);
create table if not exists public.idlechurch_match_plaetze (
  runde_id bigint not null references public.idlechurch_match_runden(id) on delete cascade,
  nr smallint not null,
  konto_id uuid references public.idlechurch_konten(id) on delete cascade,
  name text not null default '',
  figur text not null default '',
  bot boolean not null default false,
  platz smallint,
  ko smallint,
  primary key (runde_id, nr)
);
create index if not exists idlechurch_match_plaetze_konto on public.idlechurch_match_plaetze (konto_id) where konto_id is not null;
alter table public.idlechurch_match_runden enable row level security;
alter table public.idlechurch_match_plaetze enable row level security;
revoke all on public.idlechurch_match_runden, public.idlechurch_match_plaetze from anon, authenticated;

-- p_runde = { kennung, art, version, ich, plaetze: [{ name, figur } | { bot: true, figur }], ergebnis?: { sek, plaetze: [{ platz, ko }] } }
-- Doppelte und verspätete Meldungen schaden nicht: Was schon dasteht, bleibt.
create or replace function public.idlechurch_match_melden(p_token text, p_runde jsonb)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid; v_id bigint; v_zeit timestamptz; v_anzahl integer; v_ich integer; v_erg jsonb;
begin
  if not exists (select 1 from public.idlechurch_schalter where name = 'matchdaten' and stufe <> 'aus') then return json_build_object('fehler', 'aus'); end if;
  if p_runde is null or jsonb_typeof(p_runde) <> 'object' or octet_length(p_runde::text) > 3000
    or coalesce(p_runde->>'kennung', '') !~ '^[A-Za-z0-9-]{8,40}$' or coalesce(p_runde->>'art', '') not in ('bots', 'freunde')
    or jsonb_typeof(p_runde->'plaetze') is distinct from 'array' or coalesce(p_runde->>'ich', '') !~ '^[0-7]$' then return json_build_object('fehler', 'wert'); end if;
  v_anzahl := jsonb_array_length(p_runde->'plaetze'); v_ich := (p_runde->>'ich')::integer;
  if v_anzahl not between 2 and 8 or v_ich >= v_anzahl then return json_build_object('fehler', 'wert'); end if;
  v_konto := public.idlechurch_konto_von(p_token);
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;

  select id, zeit into v_id, v_zeit from public.idlechurch_match_runden where kennung = p_runde->>'kennung';
  if v_id is null then
    -- Bremse: höchstens 120 neue Runden je Konto und Stunde
    if (select count(*) from public.idlechurch_match_plaetze p join public.idlechurch_match_runden r on r.id = p.runde_id
        where p.konto_id = v_konto and r.zeit > now() - interval '1 hour') >= 120 then return json_build_object('fehler', 'takt'); end if;
    insert into public.idlechurch_match_runden (kennung, art, version) values (p_runde->>'kennung', p_runde->>'art', left(coalesce(p_runde->>'version', ''), 20))
      on conflict (kennung) do nothing;
    select id, zeit into v_id, v_zeit from public.idlechurch_match_runden where kennung = p_runde->>'kennung';
  end if;
  if v_zeit < now() - interval '1 hour' then return json_build_object('fehler', 'alt'); end if;

  -- Plätze. Steigt jemand mitten in der Runde ein, übernimmt er den Platz eines Bots
  insert into public.idlechurch_match_plaetze as p (runde_id, nr, name, figur, bot)
    select v_id, (x.nr - 1)::smallint, case when x.p->'bot' = 'true'::jsonb then '' else left(coalesce(x.p->>'name', ''), 16) end,
           case when x.p->>'figur' ~ '^[a-z]{1,20}$' then x.p->>'figur' else '' end, coalesce(x.p->'bot' = 'true'::jsonb, false)
    from jsonb_array_elements(p_runde->'plaetze') with ordinality x(p, nr) order by x.nr
    on conflict (runde_id, nr) do update set name = excluded.name, bot = false where p.bot and not excluded.bot;
  update public.idlechurch_match_plaetze set konto_id = v_konto where runde_id = v_id and nr = v_ich and konto_id is null and not bot;

  v_erg := p_runde->'ergebnis';
  if jsonb_typeof(v_erg) = 'object' and exists (select 1 from public.idlechurch_match_plaetze where runde_id = v_id and nr = v_ich and konto_id = v_konto) then
    if v_erg->>'sek' ~ '^[0-9]{1,3}$' then update public.idlechurch_match_runden set sek = greatest(coalesce(sek, 0), (v_erg->>'sek')::integer) where id = v_id; end if;
    if jsonb_typeof(v_erg->'plaetze') = 'array' then
      update public.idlechurch_match_plaetze p set
          platz = coalesce(p.platz, case when x.e->>'platz' ~ '^[1-8]$' then (x.e->>'platz')::smallint end),
          ko = coalesce(p.ko, case when x.e->>'platz' ~ '^[1-8]$' and x.e->>'ko' ~ '^[0-9]$' then (x.e->>'ko')::smallint end)
        from jsonb_array_elements(v_erg->'plaetze') with ordinality x(e, nr) where p.runde_id = v_id and p.nr = x.nr - 1;
    end if;
  end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_match_melden(text, jsonb) from public;
grant execute on function public.idlechurch_match_melden(text, jsonb) to anon, authenticated;

-- Admin: Runden der letzten p_tage Tage (1 = heute, Berliner Zeit), neueste zuerst, höchstens 1000. gesamt = wie viele es wirklich sind.
-- Runden ohne Menschen (Konto inzwischen gelöscht) zählen nicht mit.
create or replace function public.idlechurch_admin_match(p_token text, p_tage integer)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_ab timestamptz := ((now() at time zone 'Europe/Berlin')::date - (greatest(1, least(coalesce(p_tage, 7), 90)) - 1))::timestamp at time zone 'Europe/Berlin';
begin
  if public.idlechurch_admin_konto(p_token) is null then return json_build_object('fehler', 'sitzung'); end if;
  return (with r as (
      select r.* from public.idlechurch_match_runden r
      where r.zeit >= v_ab and exists (select 1 from public.idlechurch_match_plaetze p where p.runde_id = r.id and not p.bot))
    select json_build_object(
      'gesamt', (select count(*) from r),
      'runden', (select coalesce(json_agg(x order by x.zeit desc), '[]') from (
        select n.id, n.zeit, n.art, n.version, n.sek,
          (select json_agg(json_build_object('konto', k.benutzername, 'konto_id', p.konto_id, 'name', p.name, 'figur', p.figur, 'bot', p.bot, 'platz', p.platz, 'ko', p.ko) order by p.nr)
           from public.idlechurch_match_plaetze p left join public.idlechurch_konten k on k.id = p.konto_id where p.runde_id = n.id) plaetze
        from (select * from r order by zeit desc limit 1000) n) x)));
end $function$;
revoke all on function public.idlechurch_admin_match(text, integer) from public;
grant execute on function public.idlechurch_admin_match(text, integer) to anon, authenticated;

-- Aufräumen: jede Nacht alles, was älter als 90 Tage ist. Läuft auch weiter, wenn der Schalter aus ist
select cron.schedule('match-runden-aufraeumen', '47 3 * * *', $$delete from public.idlechurch_match_runden where zeit < now() - interval '90 days'$$);
