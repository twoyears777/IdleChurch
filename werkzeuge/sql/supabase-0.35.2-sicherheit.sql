-- Idle Church 0.35.2 – Sicherheits-Hotfix aus der Aufräum-Analyse (03.12.2026). Erst beim Release anwenden.
-- Mehrfach ausführbar (idempotent). Rechte bleiben (create or replace behält Grants).
--  S1: Nutzungsdaten – pro Tag nur noch begrenzt viele NEUE Zeilen (bestehende zählen weiter hoch). Vorher konnte ein
--      Skript ohne Anmeldung ~100.000 Zeilen pro Minute anlegen (Quelle/Ziel/Version frei wählbar).
--      Grenzen (Vorschlag Claude, ca. 10× der echten Werte vom 01.–03.12.2026: max. 324 / 70 / 59 Zeilen, 9 Versionen pro Tag):
--      3000 Summen-, 1000 Meilenstein-, 500 Sitzungs-Zeilen, 30 Versionen pro Tag.
--  S2: Prestige-Zeiten – zusätzlich eine Gesamtgrenze (30 pro Minute, 2000 pro Tag), weil die Kennung frei wählbar ist.
--  S6: Event-Belohnung – zwei gleichzeitige Aufrufe bekommen nicht mehr beide „ok“.
--  Event-Belohnung bis 31.12. (Wunsch Lukas): neue Spalte belohnung_bis, Abholen bis dahin (ohne Angabe wie bisher bis ende).

-- ---------- Event-Belohnung bis 31.12. ----------
alter table public.idlechurch_events add column if not exists belohnung_bis timestamptz;
update public.idlechurch_events set belohnung_bis = '2027-01-01T00:00:00+01:00' where id = 'weihnachten-2026';

create or replace function public.idlechurch_event_belohnung(p_token text, p_event text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; v_platz bigint; v_abgeholt timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if now() < e.rangliste_ende then return json_build_object('fehler', 'noch_nicht'); end if;
  if now() >= coalesce(e.belohnung_bis, e.ende) then return json_build_object('fehler', 'vorbei'); end if; -- ab 0.35.2
  select x.platz, x.abgeholt into v_platz, v_abgeholt from (
    select r.konto_id, r.abgeholt, rank() over (order by r.sterne desc) as platz
    from public.idlechurch_event_rangliste r where r.event_id = p_event and r.sterne > 0) x where x.konto_id = v_konto;
  if v_platz is null then return json_build_object('fehler', 'nicht_dabei'); end if;
  return json_build_object('platz', v_platz, 'abgeholt', v_abgeholt is not null);
end $function$;

-- ---------- S6: Belohnung nur einmal ----------
create or replace function public.idlechurch_event_belohnung_abholen(p_token text, p_event text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v json := public.idlechurch_event_belohnung(p_token, p_event); v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v->>'fehler' is not null then return v; end if;
  if (v->>'abgeholt')::boolean then return json_build_object('fehler', 'abgeholt'); end if;
  update public.idlechurch_event_rangliste set abgeholt = now() where event_id = p_event and konto_id = v_konto and abgeholt is null;
  if not found then return json_build_object('fehler', 'abgeholt'); end if; -- ab 0.35.2: gleichzeitiger zweiter Aufruf
  return json_build_object('ok', true, 'platz', (v->>'platz')::bigint);
end $function$;

-- ---------- S2: Prestige-Zeiten mit Gesamtgrenze ----------
create or replace function public.idlechurch_prestige_zeit_melden(p_kennung text, p_name text, p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_name text := left(btrim(coalesce(p_name, '')), 24); v_kennung text := btrim(coalesce(p_kennung, ''));
begin
  if v_kennung !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return json_build_object('fehler', 'kennung'); end if;
  if p_prestige is null or p_prestige < 1 or p_prestige > 100000 then return json_build_object('fehler', 'wert'); end if;
  if p_echtzeit_h is null or p_echtzeit_h < 0 or p_echtzeit_h > 10000 then return json_build_object('fehler', 'wert'); end if;
  if p_aktiv_h is null or p_aktiv_h < 0 or p_aktiv_h > 10000 then return json_build_object('fehler', 'wert'); end if;
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[0-9]{1,3})?$' then return json_build_object('fehler', 'wert'); end if;
  if v_name = '' then v_name := 'anonym #' || left(replace(v_kennung, '-', ''), 4); end if;
  if exists (select 1 from public.idlechurch_prestige_zeiten where kennung = v_kennung and erstellt > now() - interval '1 minute') then
    return json_build_object('fehler', 'zu_oft');
  end if;
  -- ab 0.35.2: Gesamtgrenze (die Kennung wählt der Client selbst)
  if (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 minute') >= 30
     or (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 day') >= 2000 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_prestige_zeiten (kennung, name, prestige_nr, echtzeit_h, aktiv_h, version)
    values (v_kennung, v_name, p_prestige, p_echtzeit_h, p_aktiv_h, p_version);
  return json_build_object('ok', true);
end $function$;

-- ---------- S1: Nutzungsdaten mit Tagesgrenze für neue Zeilen ----------
create or replace function public.idlechurch_nutzung_melden(p_version text, p_stufe integer, p_summen jsonb, p_meilensteine jsonb, p_sitzungen jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_min timestamptz := date_trunc('minute', now());
  v_anzahl integer;
  e jsonb;
  v_b double precision; v_a bigint; v_s double precision;
  v_akt double precision; v_echt double precision; v_segen double precision; v_karten bigint; v_platz integer;
  v_zk integer; v_sk integer;
  -- ab 0.35.2: Tagesgrenzen für neue Zeilen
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
       or (e->>'b')::numeric <= 0 or (e->>'b')::numeric > 1e300
       or (e->>'a')::numeric < 1 or (e->>'a')::numeric > 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_meilensteine) loop
    if jsonb_typeof(e) <> 'object' or coalesce(e->>'art', '') not in ('bau', 'prestige') or coalesce(e->>'ziel', '') !~ '^[a-z0-9_-]{0,24}$'
       or jsonb_typeof(e->'platz') <> 'number' or jsonb_typeof(e->'aktiv') <> 'number' or jsonb_typeof(e->'echt') <> 'number'
       or jsonb_typeof(e->'segen') <> 'number' or jsonb_typeof(e->'karten') <> 'number'
       or (e->>'platz')::numeric not between 0 and 50 or (e->>'aktiv')::numeric not between 0 and 10000000
       or (e->>'echt')::numeric not between 0 and 100000000 or (e->>'segen')::numeric not between 0 and 1e300
       or (e->>'karten')::numeric not between 0 and 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_sitzungen) loop
    if jsonb_typeof(e) <> 'number' or e::text::numeric <= 0 or e::text::numeric > 86400 then return json_build_object('fehler', 'wert'); end if;
  end loop;

  insert into public.idlechurch_nutzung_takt as t (minute, anzahl) values (v_min, 1)
    on conflict (minute) do update set anzahl = t.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 600 then return json_build_object('fehler', 'zu_oft'); end if;
  if v_anzahl = 1 then delete from public.idlechurch_nutzung_takt where minute < now() - interval '1 day'; end if;

  -- ab 0.35.2: neue Version an diesem Tag nur, solange es weniger als 30 sind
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
