-- Idle Church 0.56.0 (Wünsche aus dem Stabilitäts-Update 0.54.0, Go Lukas 07.12.2026). Plan Claude.
-- Teil A (additiv, schadet alten Versionen nicht – darf schon vor dem Release eingespielt werden):
--   A1 idlechurch_ip_grenze: Grenze je Gerät (Hash der IP, wie beim Feedback) und Zeitfenster
--   A2 Prestige-Zeit ohne Geräte-Kennung und Spitzname (Variante A, Lukas): neue Funktion mit 4 Werten
--   A3 Server-Sicherungen selbst zurückholen: idlechurch_sicherungen_liste / idlechurch_sicherung_zurueckholen
--   A4 Event-Grenze je Event einstellbar (Spalten sterne_basis / sterne_hoch)
-- Teil B (ändert bestehende Funktionen – erst beim Release einspielen):
--   B1 idlechurch_event_sterne_melden: realistische Grenze seit Event-Start + Grenze pro Meldung
--   B2 idlechurch_nutzung_melden: Grenze je Gerät pro Stunde, unsinnige Werte ablehnen
--   B3 alte idlechurch_prestige_zeit_melden (6 Werte, Versionen bis 0.55.0): speichert Kennung/Name nicht mehr, gleiche Grenzen
--   B4 idlechurch_spielstand_speichern: Aufbewahrung der neuen Sicherungsart 'vor_zurueckholen' (5 neueste)

-- ===================================================== Teil A =====================================================

-- A1: true = Grenze erreicht (nichts tun); sonst wird der Aufruf gezählt. Ohne erkennbare IP keine Grenze (wie beim Feedback).
-- Gespeichert wird nur der Hash (idlechurch_ip_hash), Einträge älter als 1 Tag werden gelöscht.
create or replace function public.idlechurch_ip_grenze(p_art text, p_max integer, p_fenster interval)
 returns boolean
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_ip text := public.idlechurch_ip_hash();
begin
  if v_ip = 'unbekannt' then return false; end if;
  if (select count(*) from public.idlechurch_ip_log where art = p_art and ip = v_ip and zeit > now() - p_fenster) >= p_max then
    return true;
  end if;
  insert into public.idlechurch_ip_log (art, ip) values (p_art, v_ip);
  if random() < 0.02 then delete from public.idlechurch_ip_log where zeit < now() - interval '1 day' and art in ('nutzung', 'prestige_zeit', 'zurueckholen'); end if;
  return false;
end $function$;
revoke all on function public.idlechurch_ip_grenze(text, integer, interval) from public, anon, authenticated;

-- A2: Prestige-Zeit nur mit der Zeit (ab 0.56.0). Kennung/Name bleiben leer.
alter table public.idlechurch_prestige_zeiten alter column kennung drop not null;
alter table public.idlechurch_prestige_zeiten alter column name drop not null;

create or replace function public.idlechurch_prestige_zeit_melden(p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_max integer := greatest(50, floor(2 * extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600)::integer);
begin
  -- unsinnige Werte: Prestige höchstens 2 je Stunde seit Spielstart (wie die Rangliste), Zeiten höchstens 1 Jahr
  if p_prestige is null or p_prestige < 1 or p_prestige > v_max then return json_build_object('fehler', 'wert'); end if;
  if p_echtzeit_h is null or p_echtzeit_h < 0 or p_echtzeit_h > 8760 then return json_build_object('fehler', 'wert'); end if;
  if p_aktiv_h is null or p_aktiv_h < 0 or p_aktiv_h > 8760 then return json_build_object('fehler', 'wert'); end if;
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[0-9]{1,3})?$' then return json_build_object('fehler', 'wert'); end if;
  if public.idlechurch_ip_grenze('prestige_zeit', 6, interval '1 hour') then return json_build_object('fehler', 'zu_oft'); end if;
  if (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 minute') >= 30
     or (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 day') >= 2000 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_prestige_zeiten (kennung, name, prestige_nr, echtzeit_h, aktiv_h, version)
    values (null, null, p_prestige, p_echtzeit_h, p_aktiv_h, p_version);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_prestige_zeit_melden(integer, numeric, numeric, text) from public;
grant execute on function public.idlechurch_prestige_zeit_melden(integer, numeric, numeric, text) to anon, authenticated;

-- A3: Sicherungen des eigenen Kontos (neueste zuerst, höchstens 40): [{ id, erstellt (ms), prestige, karten }]
create or replace function public.idlechurch_sicherungen_liste(p_token text)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object('liste', coalesce((select json_agg(x order by x.erstellt desc) from (
    select s.id, (extract(epoch from s.erstellt) * 1000)::bigint as erstellt,
      coalesce(floor(public.idlechurch_zahl(s.spielstand #> '{dauerhaft,prestige}')), 0)::bigint as prestige,
      public.idlechurch_anzahl(s.spielstand #> '{dauerhaft,mitarbeiter}') as karten
    from public.idlechurch_spielstand_sicherungen s where s.konto_id = v_konto
    order by s.erstellt desc, s.id desc limit 40) x), '[]'::json));
end $function$;
revoke all on function public.idlechurch_sicherungen_liste(text) from public;
grant execute on function public.idlechurch_sicherungen_liste(text) to anon, authenticated;

-- Eine Sicherung zurückholen: der jetzige Stand im Konto wird vorher selbst gesichert (grund 'vor_zurueckholen'),
-- dann ersetzt. Ranglisten-Prestige: höchstens 2 je Stunde seit Spielstart (wie beim Speichern). → { ok, spielstand, stand_zeit }
create or replace function public.idlechurch_sicherung_zurueckholen(p_token text, p_id bigint)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_stand jsonb; v_alt jsonb; v_alt_zeit bigint;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_prestige integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select s.spielstand into v_stand from public.idlechurch_spielstand_sicherungen s where s.id = p_id and s.konto_id = v_konto;
  if v_stand is null or jsonb_typeof(v_stand) <> 'object' then return json_build_object('fehler', 'keine_sicherung'); end if;
  if (select count(*) from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  select spielstand, stand_zeit into v_alt, v_alt_zeit from public.idlechurch_konten where id = v_konto for update;
  if v_alt is not null and jsonb_typeof(v_alt) = 'object' then
    insert into public.idlechurch_spielstand_sicherungen (konto_id, spielstand, stand_zeit, grund)
      values (v_konto, v_alt, v_alt_zeit, 'vor_zurueckholen');
    delete from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen' and id not in (
      select id from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      order by erstellt desc, id desc limit 5);
  end if;
  v_prestige := least(greatest(coalesce(floor(public.idlechurch_zahl(v_stand #> '{dauerhaft,prestige}')), 0), 0),
    floor(2 * greatest(extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600, 0)), 1000000)::integer;
  update public.idlechurch_konten set spielstand = v_stand, stand_zeit = v_jetzt, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_prestige, prestige_anker_zeit = now()
    where id = v_konto;
  return json_build_object('ok', true, 'spielstand', v_stand, 'stand_zeit', v_jetzt);
end $function$;
revoke all on function public.idlechurch_sicherung_zurueckholen(text, bigint) from public;
grant execute on function public.idlechurch_sicherung_zurueckholen(text, bigint) to anon, authenticated;

-- A4: Sterne-Grenze der Event-Rangliste je Event: basis × (Stunden seit Start + 1)^hoch.
-- Standard 1e10 × (h+1)^3 (aus der Simulation 07.12.2026, Extrem-Spieler holt alles sofort ab, rechnet jede Stunde):
--   Rave Night   17 h: Sim 2,1e11 · echter Bester 1,3e11 · Grenze 5,8e13 (275×)
--   Weihnachten 155 h: Sim 3,1e12 · echter Bester 7,6e12 · Grenze 3,8e16
-- Neues Event: mit EVENT=… node werkzeuge/event-simulation.mjs prüfen und ggf. die Werte in der Zeile ändern.
alter table public.idlechurch_events add column if not exists sterne_basis double precision not null default 1e10;
alter table public.idlechurch_events add column if not exists sterne_hoch double precision not null default 3;

-- ===================================================== Teil B =====================================================

-- B1: Event-Sterne melden – realistische Grenze seit Event-Start (A4), pro Meldung höchstens ×10^(1 + 0,25 × Stunden seit
-- der letzten Meldung) über dem bisherigen Stand (mind. 1e8). Vorher: 10^(9 + 0,5 × h) seit Start, pro Meldung ×10^(2 + 0,3 × h).
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; r public.idlechurch_event_rangliste;
  v_h double precision; v_grenze double precision; v_sterne double precision;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if e.start is not null and now() < e.start then return json_build_object('fehler', 'nochnicht'); end if;
  if now() >= e.rangliste_ende then return json_build_object('fehler', 'vorbei'); end if;
  if p_sterne is null or p_sterne < 0 or p_sterne = 'Infinity'::double precision or p_sterne <> p_sterne then return json_build_object('fehler', 'wert'); end if;
  select * into r from public.idlechurch_event_rangliste where event_id = p_event and konto_id = v_konto;
  v_h := greatest(extract(epoch from now() - coalesce(e.start, e.rangliste_ende - interval '30 days')) / 3600, 0);
  v_grenze := least(coalesce(e.sterne_basis, 1e10) * power(v_h + 1, coalesce(e.sterne_hoch, 3)), 1e300);
  if r.konto_id is not null then
    v_grenze := least(v_grenze, greatest(r.sterne, 1e8) * power(10::double precision,
      least(1 + 0.25 * greatest(extract(epoch from now() - r.aktualisiert) / 3600, 0), 300)));
  end if;
  v_sterne := least(p_sterne, v_grenze);
  insert into public.idlechurch_event_rangliste (event_id, konto_id, sterne) values (p_event, v_konto, v_sterne)
    on conflict (event_id, konto_id) do update set sterne = greatest(public.idlechurch_event_rangliste.sterne, excluded.sterne), aktualisiert = now()
    where public.idlechurch_event_rangliste.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;

-- B3: alte Prestige-Zeit-Meldung (Versionen bis 0.55.0): Kennung und Name werden nicht mehr gespeichert, sonst wie A2.
create or replace function public.idlechurch_prestige_zeit_melden(p_kennung text, p_name text, p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text)
 returns json
 language sql
 security definer
 set search_path to ''
as $function$
  select public.idlechurch_prestige_zeit_melden(p_prestige, p_echtzeit_h, p_aktiv_h, p_version);
$function$;

-- B2: Nutzungsdaten – neu: höchstens 40 Pakete je Gerät (IP-Hash) und Stunde (gesendet wird ca. alle 15 min und beim Wechsel in
-- den Hintergrund), unsinnige Werte abgelehnt: Spenden je Eintrag höchstens 1e100 (bisher 1e300; höchster echter Wert 07.12.: 2e13),
-- Segen höchstens 1e6, Karten höchstens 1e5, Segen je Meilenstein höchstens 1e7. Rest unverändert (0.25.0).
CREATE OR REPLACE FUNCTION public.idlechurch_nutzung_melden(p_version text, p_stufe integer, p_summen jsonb, p_meilensteine jsonb, p_sitzungen jsonb)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_min timestamptz := date_trunc('minute', now());
  v_anzahl integer;
  e jsonb;
  v_b double precision; v_a bigint; v_s double precision;
  v_akt double precision; v_echt double precision; v_segen double precision; v_karten bigint; v_platz integer;
  v_zk integer; v_sk integer;
  v_voll_s boolean; v_voll_m boolean; v_voll_z boolean;
begin
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$' then return json_build_object('fehler', 'wert'); end if;
  if p_stufe is null or p_stufe not in (0, 1, 2, 3, 5, 10, 20, 50) then return json_build_object('fehler', 'wert'); end if;
  p_summen := coalesce(p_summen, '[]'::jsonb); p_meilensteine := coalesce(p_meilensteine, '[]'::jsonb); p_sitzungen := coalesce(p_sitzungen, '[]'::jsonb);
  if jsonb_typeof(p_summen) <> 'array' or jsonb_typeof(p_meilensteine) <> 'array' or jsonb_typeof(p_sitzungen) <> 'array'
     or jsonb_array_length(p_summen) > 150 or jsonb_array_length(p_meilensteine) > 50 or jsonb_array_length(p_sitzungen) > 50
     or length(p_summen::text) + length(p_meilensteine::text) + length(p_sitzungen::text) > 40000 then
    return json_build_object('fehler', 'wert');
  end if;

  for e in select * from jsonb_array_elements(p_summen) loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e->'b') <> 'number' or jsonb_typeof(e->'a') <> 'number'
       or coalesce(e->>'w', '') not in ('spenden', 'segen', 'karten') or coalesce(e->>'q', '') !~ '^[a-z0-9_]{1,24}$'
       or coalesce(e->>'r', '') not in ('1', '-1')
       or (e->>'b')::numeric <= 0
       or (e->>'b')::numeric > (case (e->>'w') when 'spenden' then 1e100 when 'segen' then 1e6 else 1e5 end) -- ab 0.56.0 (Klammern: sonst endet die IF-Bedingung am ersten then)
       or (e->>'a')::numeric < 1 or (e->>'a')::numeric > 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_meilensteine) loop
    if jsonb_typeof(e) <> 'object' or coalesce(e->>'art', '') not in ('bau', 'prestige') or coalesce(e->>'ziel', '') !~ '^[a-z0-9_-]{0,24}$'
       or jsonb_typeof(e->'platz') <> 'number' or jsonb_typeof(e->'aktiv') <> 'number' or jsonb_typeof(e->'echt') <> 'number'
       or jsonb_typeof(e->'segen') <> 'number' or jsonb_typeof(e->'karten') <> 'number'
       or (e->>'platz')::numeric not between 0 and 50 or (e->>'aktiv')::numeric not between 0 and 10000000
       or (e->>'echt')::numeric not between 0 and 100000000 or (e->>'segen')::numeric not between 0 and 1e7 -- ab 0.56.0 (vorher 1e300)
       or (e->>'karten')::numeric not between 0 and 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_sitzungen) loop
    if jsonb_typeof(e) <> 'number' or e::text::numeric <= 0 or e::text::numeric > 86400 then return json_build_object('fehler', 'wert'); end if;
  end loop;

  -- ab 0.56.0: je Gerät höchstens 40 Pakete pro Stunde (erst nach der Prüfung: ungültige Pakete zählen nicht)
  if public.idlechurch_ip_grenze('nutzung', 40, interval '1 hour') then return json_build_object('fehler', 'zu_oft'); end if;

  insert into public.idlechurch_nutzung_takt as t (minute, anzahl) values (v_min, 1)
    on conflict (minute) do update set anzahl = t.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 600 then return json_build_object('fehler', 'zu_oft'); end if;
  if v_anzahl = 1 then delete from public.idlechurch_nutzung_takt where minute < now() - interval '1 day'; end if;

  if not exists (select 1 from public.idlechurch_nutzung_summen where tag = v_tag and version = p_version)
     and (select count(distinct version) from public.idlechurch_nutzung_summen where tag = v_tag) >= 30 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  v_voll_s := (select count(*) from public.idlechurch_nutzung_summen where tag = v_tag) >= 3000;
  v_voll_m := (select count(*) from public.idlechurch_nutzung_meilensteine where tag = v_tag) >= 1000;
  v_voll_z := (select count(*) from public.idlechurch_nutzung_sitzungen where tag = v_tag) >= 500;

  for e in select * from jsonb_array_elements(p_summen) loop
    v_b := (e->>'b')::double precision; v_a := floor((e->>'a')::numeric)::bigint;
    if v_voll_s then
      update public.idlechurch_nutzung_summen s set betrag = least(s.betrag + v_b, 1e307), anzahl = s.anzahl + v_a
        where s.tag = v_tag and s.version = p_version and s.stufe = p_stufe and s.waehrung = e->>'w' and s.quelle = e->>'q'
          and s.richtung = (e->>'r')::smallint;
    else
      insert into public.idlechurch_nutzung_summen as s (tag, version, stufe, waehrung, quelle, richtung, betrag, anzahl)
        values (v_tag, p_version, p_stufe, e->>'w', e->>'q', (e->>'r')::smallint, v_b, v_a)
        on conflict (tag, version, stufe, waehrung, quelle, richtung)
        do update set betrag = least(s.betrag + excluded.betrag, 1e307), anzahl = s.anzahl + excluded.anzahl;
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_meilensteine) loop
    v_akt := (e->>'aktiv')::double precision; v_echt := (e->>'echt')::double precision;
    v_segen := (e->>'segen')::double precision; v_karten := floor((e->>'karten')::numeric)::bigint;
    v_platz := floor((e->>'platz')::numeric)::integer;
    v_zk := (select max(k) from unnest(array[0, 1, 2, 5, 10, 30, 60, 120, 300, 600, 1440]) k where k <= v_akt / 60);
    if v_voll_m then
      update public.idlechurch_nutzung_meilensteine m set anzahl = m.anzahl + 1, aktiv_sek_summe = m.aktiv_sek_summe + v_akt,
          echt_sek_summe = m.echt_sek_summe + v_echt, segen_summe = least(m.segen_summe + v_segen, 1e307), karten_summe = m.karten_summe + v_karten
        where m.tag = v_tag and m.version = p_version and m.stufe = p_stufe and m.art = e->>'art' and m.ziel = e->>'ziel'
          and m.platz = v_platz and m.zeit_klasse = v_zk;
    else
      insert into public.idlechurch_nutzung_meilensteine as m
        (tag, version, stufe, art, ziel, platz, zeit_klasse, anzahl, aktiv_sek_summe, echt_sek_summe, segen_summe, karten_summe)
        values (v_tag, p_version, p_stufe, e->>'art', e->>'ziel', v_platz, v_zk, 1, v_akt, v_echt, v_segen, v_karten)
        on conflict (tag, version, stufe, art, ziel, platz, zeit_klasse)
        do update set anzahl = m.anzahl + 1, aktiv_sek_summe = m.aktiv_sek_summe + excluded.aktiv_sek_summe,
          echt_sek_summe = m.echt_sek_summe + excluded.echt_sek_summe,
          segen_summe = least(m.segen_summe + excluded.segen_summe, 1e307), karten_summe = m.karten_summe + excluded.karten_summe;
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_sitzungen) loop
    v_s := e::text::double precision;
    v_sk := (select max(k) from unnest(array[0, 30, 60, 120, 300, 600, 1200, 1800, 3600, 7200]) k where k <= v_s);
    if v_voll_z then
      update public.idlechurch_nutzung_sitzungen z set anzahl = z.anzahl + 1, sek_summe = z.sek_summe + v_s
        where z.tag = v_tag and z.version = p_version and z.stufe = p_stufe and z.klasse_sek = v_sk;
    else
      insert into public.idlechurch_nutzung_sitzungen as z (tag, version, stufe, klasse_sek, anzahl, sek_summe)
        values (v_tag, p_version, p_stufe, v_sk, 1, v_s)
        on conflict (tag, version, stufe, klasse_sek)
        do update set anzahl = z.anzahl + 1, sek_summe = z.sek_summe + excluded.sek_summe;
    end if;
  end loop;
  return json_build_object('ok', true);
exception when others then
  return json_build_object('fehler', 'wert');
end $function$;

-- B4: Spielstand speichern – wie 0.54.0, neu: Sicherungen 'vor_zurueckholen' (Stand vor dem Zurückholen einer Sicherung,
-- A3) bleiben, die 5 neuesten.
CREATE OR REPLACE FUNCTION public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean DEFAULT false)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_alt bigint; v_p jsonb; v_prestige integer := 0;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_zeit bigint;
  v_alt_prestige integer; v_alt_akt timestamptz; v_grenze numeric; v_anker integer; v_anker_zeit timestamptz;
  v_alt_stand jsonb; v_grund text; -- ab 0.52.1: Sicherung
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object'
    or jsonb_typeof(p_spielstand -> 'lauf') <> 'object' or jsonb_typeof(p_spielstand -> 'dauerhaft') <> 'object'
    or p_zeit is null or p_zeit <= 0 then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if octet_length(p_spielstand::text) > 50000 then return json_build_object('fehler', 'zu_gross'); end if; -- ab 0.36.0 (S5)
  v_zeit := case when p_zeit > v_jetzt + 86400000 then v_jetzt else p_zeit end;
  select stand_zeit, prestige, aktualisiert, prestige_anker, prestige_anker_zeit, spielstand
    into v_alt, v_alt_prestige, v_alt_akt, v_anker, v_anker_zeit, v_alt_stand
    from public.idlechurch_konten where id = v_konto for update;
  if v_alt > coalesce(p_basis, 0) and not coalesce(p_erzwingen, false) then
    return json_build_object('fehler', 'konflikt', 'stand_zeit', v_alt);
  end if;
  -- ab 0.52.1 (Hotfix, Meldung Till67): alten Stand sichern; ab 0.54.0 längere Aufbewahrung (siehe Kopf der Datei)
  if v_alt_stand is not null and jsonb_typeof(v_alt_stand) = 'object' then
    v_grund := case
      when coalesce(public.idlechurch_zahl(v_alt_stand #> '{dauerhaft,prestige}'), 0)
         > coalesce(public.idlechurch_zahl(p_spielstand #> '{dauerhaft,prestige}'), 0) then 'weniger_prestige'
      when public.idlechurch_anzahl(v_alt_stand #> '{dauerhaft,mitarbeiter}')
         > public.idlechurch_anzahl(p_spielstand #> '{dauerhaft,mitarbeiter}') then 'weniger_karten'
      when not exists (select 1 from public.idlechurch_spielstand_sicherungen s
        where s.konto_id = v_konto and s.grund <> 'erzwungen' and s.erstellt > now() - interval '6 hours') then 'regelmaessig'
      when coalesce(p_erzwingen, false) then 'erzwungen'
      else null end;
    if v_grund is not null then
      insert into public.idlechurch_spielstand_sicherungen (konto_id, spielstand, stand_zeit, grund)
        values (v_konto, v_alt_stand, v_alt, v_grund);
      delete from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and id in (
        select x.id from (
          select s.id, s.grund, s.erstellt,
            row_number() over (partition by s.grund order by s.erstellt desc, s.id desc) as nr_grund,
            row_number() over (partition by (s.erstellt at time zone 'Europe/Berlin')::date
              order by (s.grund <> 'erzwungen') desc, s.erstellt asc, s.id asc) as nr_tag
          from public.idlechurch_spielstand_sicherungen s where s.konto_id = v_konto) x
        where not (
          (x.grund = 'erzwungen' and x.nr_grund <= 5)
          or (x.grund in ('weniger_prestige', 'weniger_karten') and x.nr_grund <= 10)
          or (x.grund = 'vor_zurueckholen' and x.nr_grund <= 5) -- ab 0.56.0
          or (x.grund = 'regelmaessig' and x.erstellt > now() - interval '7 days')
          or (x.nr_tag = 1 and x.erstellt > now() - interval '30 days')));
    end if;
  end if;
  v_p := p_spielstand -> 'dauerhaft' -> 'prestige';
  if jsonb_typeof(v_p) = 'number' then v_prestige := least(greatest(floor((v_p #>> '{}')::numeric), 0), 1000000)::integer; end if;
  -- ab 0.36.0 (S3): Ranglisten-Prestige je Stunden-Fenster höchstens +2 gegenüber dem Stand zu Fensterbeginn (Anker),
  -- nach längerer Pause zusätzlich 2 je Stunde seit dem letzten Speichern; insgesamt höchstens 2 je Stunde seit dem
  -- Spielstart (28.11.2026). Wird nur gedeckelt (Speichern klappt immer), niedriger darf es immer werden.
  -- Review 0.36.0: vorher galt das +2 je Aufruf → per Skript in Sekunden umgehbar.
  if v_anker_zeit is null or v_anker_zeit < now() - interval '1 hour' then
    v_anker := coalesce(v_alt_prestige, 0); v_anker_zeit := now();
  end if;
  v_grenze := least(
    v_anker + 2 + 2 * greatest(extract(epoch from v_anker_zeit - coalesce(v_alt_akt, v_anker_zeit)) / 3600, 0),
    2 * greatest(extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600, 0));
  v_prestige := least(v_prestige, greatest(floor(v_grenze), coalesce(v_alt_prestige, 0), 0))::integer; -- nie unter den schon erlaubten Stand deckeln
  update public.idlechurch_konten set spielstand = p_spielstand, stand_zeit = v_zeit, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_anker, prestige_anker_zeit = v_anker_zeit
    where id = v_konto;
  return json_build_object('ok', true, 'stand_zeit', v_zeit);
end $function$;

