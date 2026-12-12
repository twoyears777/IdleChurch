-- Idle Church 0.96.0: Koop-Karte 2 + Bestzeiten (Wunsch Lukas 12.12.2026: „möglichst gut balancte Map, extreme Vielspieler
-- in 4 h, die Zeit wird ab sofort getrackt und der Highscore geht nach schnellster Run“).
-- Beim Release VOR dem Push einspielen (rückwärtsverträglich: alte Handys ignorieren die neuen Felder).
--  1. Spalte karte: alte Partien = 1 (laufen mit den alten Werten sauber zu Ende), neue Partien = 2 (Spalten-Standard).
--  2. Werte je Karte: idlechurch_koop_werte(karte, platz). Karte 1 = idlechurch_koop_platz (0.88.0), Karte 2 = eigene Tabelle
--     (wie js/inhalte/koop.js KOOP_KARTE2.plaetze; tests/koop.test.mjs vergleicht KOOP2_WERTE_START … ENDE).
--  3. Kaufen, Bauen, Annehmen (Obergrenze der Faktoren) rechnen mit der Karte der Partie; Sicht liefert 'karte'.
--  4. Neue Rangliste idlechurch_koop_bestzeiten: schnellster Sieg auf Karte 2 je Team (Lukas: Team-Eintrag), Zeit = Annehmen
--     bis Sieg. Die alte idlechurch_koop_rangliste (Siege) bleibt für alte Handys bestehen.

alter table public.idlechurch_koop add column if not exists karte smallint not null default 1;
alter table public.idlechurch_koop alter column karte set default 2;
create index if not exists idlechurch_koop_bestzeit on public.idlechurch_koop (karte, status);

-- Werte je Karte und Platz (Baupreis, Stufenpreis am Anfang, Preisfaktor, Spenden pro Durchlauf, Dauer)
create or replace function public.idlechurch_koop_werte(p_karte integer, p_platz integer)
 returns table (freischalt double precision, basis double precision, faktor double precision, ertrag double precision, dauer double precision)
 language sql immutable set search_path to ''
as $function$
  select * from public.idlechurch_koop_platz(p_platz) where coalesce(p_karte, 1) <> 2
  union all
  select w.freischalt, w.basis, w.faktor, w.ertrag, w.dauer from (values
    -- KOOP2_WERTE_START (Test in tests/koop.test.mjs vergleicht mit KOOP_KARTE2.plaetze)
    (1, 0::double precision, 4::double precision, 1.07::double precision, 1::double precision, 2::double precision),
    (2, 3700, 3700, 1.123, 12, 4),
    (3, 90000, 90000, 1.147, 160, 8),
    (4, 680000, 680000, 1.14, 2500, 15),
    (5, 2800000, 2800000, 1.133, 46000, 29),
    (6, 270000000, 270000000, 1.127, 930000, 52),
    (7, 2200000000, 2200000000, 1.12, 20000000, 90)
    -- KOOP2_WERTE_ENDE
  ) as w(nr, freischalt, basis, faktor, ertrag, dauer) where p_karte = 2 and w.nr = p_platz;
$function$;

create or replace function public.idlechurch_koop_preis2(p_karte integer, p_platz integer, p_stufe integer, p_anzahl integer)
 returns double precision language sql immutable set search_path to ''
as $function$
  select w.basis * power(w.faktor, p_stufe) * (power(w.faktor, p_anzahl) - 1) / (w.faktor - 1)
  from public.idlechurch_koop_werte(p_karte, p_platz) w;
$function$;

-- Sicht wie in 0.91.0, dazu karte
create or replace function public.idlechurch_koop_sicht(p_id bigint, p_konto uuid)
 returns json language plpgsql stable security definer set search_path to ''
as $function$
declare p public.idlechurch_koop; v_a boolean; v_partner text; v_sek double precision; v_chat bigint; v_chat_partner bigint;
begin
  select * into p from public.idlechurch_koop where id = p_id;
  if p.id is null then return null; end if;
  v_a := p.konto_a = p_konto;
  select benutzername into v_partner from public.idlechurch_konten where id = case when v_a then p.konto_b else p.konto_a end;
  v_sek := case when p.status = 'laufend' then greatest(0, extract(epoch from now() - p.stand_zeit)) else 0 end;
  select max(c.id), max(c.id) filter (where c.von <> case when v_a then 'a' else 'b' end) into v_chat, v_chat_partner
    from public.idlechurch_koop_chat c where c.partie = p.id;
  return json_build_object(
    'id', p.id, 'status', p.status, 'ich', case when v_a then 'a' else 'b' end, 'partner', v_partner,
    'karte', p.karte,
    'plaetze', p.plaetze, 'stufen', p.stufen, 'faktoren', p.faktoren,
    'charaktereIch', case when v_a then p.charaktere_a else p.charaktere_b end,
    'charakterePartner', case when v_a then p.charaktere_b else p.charaktere_a end,
    'bauIch', case when v_a then p.bau_a else p.bau_b end,
    'bauPartner', case when v_a then p.bau_b else p.bau_a end,
    'spenden', p.spenden + p.rate * v_sek, 'rate', p.rate, 'stand', p.stand,
    'gestartet', (extract(epoch from p.gestartet) * 1000)::bigint, 'ende', (extract(epoch from p.ende) * 1000)::bigint,
    'aufgegebenIch', p.aufgegeben_von = p_konto,
    'belohnt', case when v_a then p.belohnt_a else p.belohnt_b end,
    'kanal', case when p.status = 'laufend' then p.kanal else null end,
    'chatId', coalesce(v_chat, 0), 'chatPartner', coalesce(v_chat_partner, 0));
end $function$;

-- Annehmen wie in 0.88.0, Obergrenze der Faktoren mit den Werten der Karte der Partie
create or replace function public.idlechurch_koop_annehmen(p_token text, p_id bigint, p_charaktere jsonb, p_faktoren double precision[])
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; i integer; w record;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if not public.idlechurch_koop_charaktere_ok(p_charaktere) then return json_build_object('fehler', 'wert'); end if;
  if p_faktoren is null or array_length(p_faktoren, 1) <> 7 then return json_build_object('fehler', 'wert'); end if;
  perform pg_advisory_xact_lock(hashtext('idlechurch_koop'));
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or p.konto_b <> v_konto then return json_build_object('fehler', 'partie'); end if;
  for i in 1..7 loop
    select * into w from public.idlechurch_koop_werte(p.karte, i);
    -- grobe Obergrenze: höchstens 100 000 × Grundwert (Spenden pro Durchlauf ÷ Dauer)
    if p_faktoren[i] is null or p_faktoren[i] <> p_faktoren[i] or p_faktoren[i] <= 0
       or p_faktoren[i] > w.ertrag / w.dauer * 100000 then return json_build_object('fehler', 'wert'); end if;
  end loop;
  if p.status <> 'eingeladen' then return json_build_object('fehler', 'status'); end if;
  if public.idlechurch_koop_wartezeit(v_konto) is not null then return json_build_object('fehler', 'wartezeit'); end if;
  update public.idlechurch_koop set status = 'laufend', charaktere_b = p_charaktere, faktoren = p_faktoren,
    gestartet = now(), stand_zeit = now(), spenden = 0, rate = public.idlechurch_koop_rate(stufen, p_faktoren), stand = stand + 1
    where id = p_id;
  return json_build_object('ok', true, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Stufen kaufen wie in 0.88.0, Preis nach der Karte der Partie
create or replace function public.idlechurch_koop_kaufen(p_token text, p_id bigint, p_platz integer, p_stufe integer, p_anzahl integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_spenden double precision; v_kosten double precision;
  v_stufen integer[]; v_sieg boolean;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_platz is null or p_platz not between 1 and 7 or p_anzahl is null or p_anzahl not between 1 and 1000 then
    return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  if p.stufen[p_platz] <= 0 or p.stufen[p_platz] <> p_stufe then
    return json_build_object('fehler', 'veraltet', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_spenden := p.spenden + p.rate * greatest(0, extract(epoch from now() - p.stand_zeit));
  v_kosten := public.idlechurch_koop_preis2(p.karte, p_platz, p_stufe, p_anzahl);
  if v_kosten > v_spenden then return json_build_object('fehler', 'zu_wenig', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_stufen := p.stufen;
  v_stufen[p_platz] := p_stufe + p_anzahl;
  v_sieg := v_stufen[7] >= 10;
  update public.idlechurch_koop set spenden = v_spenden - v_kosten, stand_zeit = now(), stufen = v_stufen,
    rate = public.idlechurch_koop_rate(v_stufen, p.faktoren), stand = stand + 1,
    status = case when v_sieg then 'gewonnen' else status end, ende = case when v_sieg then now() else ende end
    where id = p_id;
  return json_build_object('ok', true, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Bauen wie in 0.88.0, Baupreis nach der Karte der Partie
create or replace function public.idlechurch_koop_bauen(p_token text, p_id bigint, p_platz integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_a boolean; v_spenden double precision;
  v_kosten double precision; v_stufen integer[]; v_bau_a boolean[]; v_bau_b boolean[]; v_gebaut boolean := false;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_platz is null or p_platz not between 1 and 7 then return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  if p.stufen[p_platz] > 0 then return json_build_object('fehler', 'veraltet', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_a := v_konto = p.konto_a;
  v_bau_a := p.bau_a; v_bau_b := p.bau_b; v_stufen := p.stufen;
  if v_a then v_bau_a[p_platz] := true; else v_bau_b[p_platz] := true; end if;
  v_spenden := p.spenden + p.rate * greatest(0, extract(epoch from now() - p.stand_zeit));
  if v_bau_a[p_platz] and v_bau_b[p_platz] then
    select w.freischalt into v_kosten from public.idlechurch_koop_werte(p.karte, p_platz) w;
    if v_kosten <= v_spenden then
      v_spenden := v_spenden - v_kosten; v_stufen[p_platz] := 1; v_bau_a[p_platz] := false; v_bau_b[p_platz] := false; v_gebaut := true;
    end if;
  end if;
  update public.idlechurch_koop set spenden = v_spenden, stand_zeit = now(), stufen = v_stufen, bau_a = v_bau_a, bau_b = v_bau_b,
    rate = public.idlechurch_koop_rate(v_stufen, p.faktoren), stand = stand + 1
    where id = p_id;
  return json_build_object('ok', true, 'gebaut', v_gebaut, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Bestzeiten: schnellster Sieg auf Karte 2 je Team (beide Reihenfolgen = ein Team), die besten p_anzahl und das eigene Team
create or replace function public.idlechurch_koop_bestzeiten(p_token text, p_anzahl integer)
 returns table (platz bigint, spieler_a text, spieler_b text, ms bigint, ich boolean)
 language sql security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  laeufe as (
    select least(k.konto_a, k.konto_b) as x, greatest(k.konto_a, k.konto_b) as y,
      (extract(epoch from k.ende - k.gestartet) * 1000)::bigint as ms
    from public.idlechurch_koop k
    where k.karte = 2 and k.status = 'gewonnen' and k.gestartet is not null and k.ende > k.gestartet
  ),
  teams as (select l.x, l.y, min(l.ms) as ms from laeufe l group by l.x, l.y),
  liste as (
    select rank() over (order by t.ms) as platz, ka.benutzername as a, kb.benutzername as b, t.ms, t.x, t.y
    from teams t join public.idlechurch_konten ka on ka.id = t.x join public.idlechurch_konten kb on kb.id = t.y
    where not coalesce(ka.aus_rangliste, false) and not coalesce(kb.aus_rangliste, false)
  )
  select l.platz, l.a, l.b, l.ms, coalesce((select id from ich) in (l.x, l.y), false) from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or (select id from ich) in (l.x, l.y)
  order by l.platz, l.ms;
$function$;

-- Rechte: nur die RPCs sind öffentlich, die Hilfsfunktionen nicht
revoke all on function public.idlechurch_koop_werte(integer, integer) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_preis2(integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_bestzeiten(text, integer) from public;
grant execute on function public.idlechurch_koop_bestzeiten(text, integer) to anon, authenticated;
