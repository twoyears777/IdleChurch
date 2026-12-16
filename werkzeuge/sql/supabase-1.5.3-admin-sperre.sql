-- 1.5.3 (16.12.2026): Admin-Sperre dicht machen + Signal für die App.
-- 1. Speichern: Die Grenze hängt nicht mehr an der Zeit seit dem Eingriff (die wuchs mit und ließ den alten Geräte-Stand
--    nach ein paar Stunden wieder durch), sondern am Stand im Konto: höchstens Konto-Prestige + 2, plus 2 je Stunde seit
--    dem letzten angenommenen Speichern, davon höchstens 4 (längere Offline-Strecke). Gilt nur für Konten mit Admin-Eingriff.
-- 2. Sicherung zurückholen: nach einem Admin-Eingriff nur noch Sicherungen, die danach entstanden sind.
-- 3. Laden: gibt admin_zeit mit (Zeit des Eingriffs in ms) – die App (ab 1.5.3) übernimmt den Stand dann ohne Auswahlfenster.
-- Konten ohne Admin-Eingriff (admin_prestige null): keine Änderung.

create or replace function public.idlechurch_spielstand_laden(p_token text)
 returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); k public.idlechurch_konten;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into k from public.idlechurch_konten where id = v_konto;
  return json_build_object('benutzername', k.benutzername, 'spielstand', k.spielstand, 'stand_zeit', k.stand_zeit,
    'admin_zeit', case when k.admin_prestige is not null and k.admin_prestige_zeit is not null
      then (extract(epoch from k.admin_prestige_zeit) * 1000)::bigint else null end);
end $function$;

create or replace function public.idlechurch_sicherung_zurueckholen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_stand jsonb; v_alt jsonb; v_alt_zeit bigint;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_prestige integer; v_erstellt timestamptz; v_admin_zeit timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select s.spielstand, s.erstellt into v_stand, v_erstellt from public.idlechurch_spielstand_sicherungen s where s.id = p_id and s.konto_id = v_konto;
  if v_stand is null or jsonb_typeof(v_stand) <> 'object' then return json_build_object('fehler', 'keine_sicherung'); end if;
  if (select count(*) from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  select spielstand, stand_zeit, admin_prestige_zeit into v_alt, v_alt_zeit, v_admin_zeit from public.idlechurch_konten where id = v_konto for update;
  -- ab 1.5.3: nach einem Admin-Eingriff keine Sicherung von davor (auch nicht die „vor Admin“-Sicherung selbst)
  if v_admin_zeit is not null and v_erstellt <= v_admin_zeit then
    return json_build_object('fehler', 'keine_sicherung');
  end if;
  if exists (select 1 from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      and erstellt > now() - interval '24 hours')
    and coalesce(public.idlechurch_zahl(v_stand #> '{dauerhaft,prestige}'), 0)
      <= coalesce(public.idlechurch_zahl(v_alt #> '{dauerhaft,prestige}'), 0) then
    return json_build_object('fehler', 'einmal_am_tag');
  end if;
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

create or replace function public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean default false)
 returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_alt bigint; v_p jsonb; v_prestige integer := 0;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_zeit bigint;
  v_alt_prestige integer; v_alt_akt timestamptz; v_grenze numeric; v_anker integer; v_anker_zeit timestamptz;
  v_alt_stand jsonb; v_grund text; v_admin integer; v_admin_zeit timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object'
    or jsonb_typeof(p_spielstand -> 'lauf') <> 'object' or jsonb_typeof(p_spielstand -> 'dauerhaft') <> 'object'
    or p_zeit is null or p_zeit <= 0 then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if octet_length(p_spielstand::text) > 50000 then return json_build_object('fehler', 'zu_gross'); end if;
  v_zeit := case when p_zeit > v_jetzt + 86400000 then v_jetzt else p_zeit end;
  select stand_zeit, prestige, aktualisiert, prestige_anker, prestige_anker_zeit, spielstand, admin_prestige, admin_prestige_zeit
    into v_alt, v_alt_prestige, v_alt_akt, v_anker, v_anker_zeit, v_alt_stand, v_admin, v_admin_zeit
    from public.idlechurch_konten where id = v_konto for update;
  if v_alt > coalesce(p_basis, 0) and not coalesce(p_erzwingen, false) then
    return json_build_object('fehler', 'konflikt', 'stand_zeit', v_alt);
  end if;
  -- ab 1.5.3: Grenze am Stand im Konto, nicht an der Zeit seit dem Eingriff (siehe Kopf)
  if v_admin is not null and v_admin_zeit is not null
    and coalesce(public.idlechurch_zahl(p_spielstand #> '{dauerhaft,prestige}'), 0)
      > greatest(v_admin, coalesce(public.idlechurch_zahl(v_alt_stand #> '{dauerhaft,prestige}'), 0)) + 2
        + least(4, 2 * greatest(extract(epoch from now() - coalesce(v_alt_akt, now())) / 3600, 0)) then
    return json_build_object('fehler', 'gesperrt', 'stand_zeit', v_alt); -- ab 1.5.4 (Migration idlechurch_1_5_4_admin_gesperrt): eigene Antwort statt 'konflikt'
  end if;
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
          or (x.grund = 'vor_zurueckholen' and x.nr_grund <= 5)
          or (x.grund = 'regelmaessig' and x.erstellt > now() - interval '7 days')
          or (x.nr_tag = 1 and x.erstellt > now() - interval '30 days')));
    end if;
  end if;
  v_p := p_spielstand -> 'dauerhaft' -> 'prestige';
  if jsonb_typeof(v_p) = 'number' then v_prestige := least(greatest(floor((v_p #>> '{}')::numeric), 0), 1000000)::integer; end if;
  if v_anker_zeit is null or v_anker_zeit < now() - interval '1 hour' then
    v_anker := coalesce(v_alt_prestige, 0); v_anker_zeit := now();
  end if;
  v_grenze := least(
    v_anker + 2 + 2 * greatest(extract(epoch from v_anker_zeit - coalesce(v_alt_akt, v_anker_zeit)) / 3600, 0),
    2 * greatest(extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600, 0));
  v_prestige := least(v_prestige, greatest(floor(v_grenze), coalesce(v_alt_prestige, 0), 0))::integer;
  update public.idlechurch_konten set spielstand = p_spielstand, stand_zeit = v_zeit, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_anker, prestige_anker_zeit = v_anker_zeit
    where id = v_konto;
  return json_build_object('ok', true, 'stand_zeit', v_zeit);
end $function$;
