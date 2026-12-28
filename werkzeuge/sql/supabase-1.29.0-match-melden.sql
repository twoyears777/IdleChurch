-- 1.29.0 (28.12.2026): DESERT, Runden melden – Lücken aus der unabhängigen Prüfung schließen. Ersetzt nur die Funktion aus supabase-1.28.0-match-daten.sql, Tabellen bleiben.
--  1. Zeigte „ich“ auf den Platz eines Bots, zählte die Bremse nichts: Damit konnte ein einzelnes Konto beliebig viele erfundene Runden anlegen. Jetzt abgelehnt, dazu eine Grenze für alle zusammen.
--  2. Plätze entstehen nur noch zusammen mit der Runde. Vorher stand der Name eines gelöschten Kontos wieder da, wenn danach noch die Endmeldung eines Mitspielers kam.
--  3. Ein Konto belegt höchstens einen Platz je Runde, und fürs eigene Ergebnis zählt das eigene Handy (vorher galt, wer zuerst meldet).
--  4. Namen: nur Zeichen, die es im Spiel gibt (wie nameSauber in js/logik/matchstand.js).
-- Mit dem Release ausführen (Migration „idlechurch_1_29_0_match_melden“). Geprüft in einem lokalen Postgres: werkzeuge/sql/pruefen/match-melden.sh.

create or replace function public.idlechurch_match_melden(p_token text, p_runde jsonb)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid; v_id bigint; v_zeit timestamptz; v_anzahl integer; v_ich integer; v_erg jsonb;
begin
  if not exists (select 1 from public.idlechurch_schalter where name = 'matchdaten' and stufe <> 'aus') then return json_build_object('fehler', 'aus'); end if;
  if p_runde is null or jsonb_typeof(p_runde) <> 'object' or octet_length(p_runde::text) > 3000
    or coalesce(p_runde->>'kennung', '') !~ '^[A-Za-z0-9-]{8,40}$' or coalesce(p_runde->>'art', '') not in ('bots', 'freunde')
    or jsonb_typeof(p_runde->'plaetze') is distinct from 'array' or coalesce(p_runde->>'ich', '') !~ '^[0-7]$' then return json_build_object('fehler', 'wert'); end if;
  v_anzahl := jsonb_array_length(p_runde->'plaetze'); v_ich := (p_runde->>'ich')::integer;
  if v_anzahl not between 2 and 8 or v_ich >= v_anzahl or coalesce(p_runde->'plaetze'->v_ich->'bot' = 'true'::jsonb, false) then return json_build_object('fehler', 'wert'); end if;
  v_konto := public.idlechurch_konto_von(p_token);
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;

  select id, zeit into v_id, v_zeit from public.idlechurch_match_runden where kennung = p_runde->>'kennung';
  if v_id is null then
    -- Bremse: höchstens 120 neue Runden je Konto und Stunde, 3000 von allen zusammen
    if (select count(*) from public.idlechurch_match_plaetze p join public.idlechurch_match_runden r on r.id = p.runde_id
        where p.konto_id = v_konto and r.zeit > now() - interval '1 hour') >= 120
      or (select count(*) from public.idlechurch_match_runden where zeit > now() - interval '1 hour') >= 3000 then return json_build_object('fehler', 'takt'); end if;
    insert into public.idlechurch_match_runden (kennung, art, version) values (p_runde->>'kennung', p_runde->>'art', left(coalesce(p_runde->>'version', ''), 20))
      on conflict (kennung) do nothing returning id, zeit into v_id, v_zeit;
    if v_id is not null then
      insert into public.idlechurch_match_plaetze (runde_id, nr, name, figur, bot)
        select v_id, (x.nr - 1)::smallint,
               case when x.p->'bot' = 'true'::jsonb then '' else left(regexp_replace(coalesce(x.p->>'name', ''), '[^A-Za-z0-9À-ÖØ-öø-ſ ]', '', 'g'), 16) end,
               case when x.p->>'figur' ~ '^[a-z]{1,20}$' then x.p->>'figur' else '' end, coalesce(x.p->'bot' = 'true'::jsonb, false)
        from jsonb_array_elements(p_runde->'plaetze') with ordinality x(p, nr) order by x.nr;
    else
      select id, zeit into v_id, v_zeit from public.idlechurch_match_runden where kennung = p_runde->>'kennung'; -- ein Mitspieler war im selben Moment schneller
    end if;
  end if;
  if v_zeit < now() - interval '1 hour' then return json_build_object('fehler', 'alt'); end if;

  -- Steigt jemand mitten in der Runde ein, übernimmt er den Platz eines Bots
  update public.idlechurch_match_plaetze p set name = left(regexp_replace(coalesce(x.p->>'name', ''), '[^A-Za-z0-9À-ÖØ-öø-ſ ]', '', 'g'), 16), bot = false
    from jsonb_array_elements(p_runde->'plaetze') with ordinality x(p, nr) where p.runde_id = v_id and p.nr = x.nr - 1 and p.bot and not coalesce(x.p->'bot' = 'true'::jsonb, false);
  update public.idlechurch_match_plaetze set konto_id = v_konto where runde_id = v_id and nr = v_ich and konto_id is null and not bot
    and not exists (select 1 from public.idlechurch_match_plaetze where runde_id = v_id and konto_id = v_konto);

  v_erg := p_runde->'ergebnis';
  if jsonb_typeof(v_erg) = 'object' and exists (select 1 from public.idlechurch_match_plaetze where runde_id = v_id and nr = v_ich and konto_id = v_konto) then
    if v_erg->>'sek' ~ '^[0-9]{1,3}$' then update public.idlechurch_match_runden set sek = greatest(coalesce(sek, 0), (v_erg->>'sek')::integer) where id = v_id; end if;
    if jsonb_typeof(v_erg->'plaetze') = 'array' then
      update public.idlechurch_match_plaetze p set platz = (x.e->>'platz')::smallint, ko = case when x.e->>'ko' ~ '^[0-9]$' then (x.e->>'ko')::smallint end
        from jsonb_array_elements(v_erg->'plaetze') with ordinality x(e, nr) where p.runde_id = v_id and p.nr = x.nr - 1 and x.e->>'platz' ~ '^[1-8]$' and (p.platz is null or p.nr = v_ich);
    end if;
  end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_match_melden(text, jsonb) from public;
grant execute on function public.idlechurch_match_melden(text, jsonb) to anon, authenticated;
