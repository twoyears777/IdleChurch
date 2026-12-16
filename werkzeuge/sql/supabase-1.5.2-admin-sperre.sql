-- Idle Church 1.5.2 (16.12.2026, Go Lukas): Ein per Admin gesetzter Spielstand hielt nicht – der Spieler konnte im Fenster
-- „Welcher Spielstand?“ sein Gerät wählen und den alten Stand erzwungen wieder hochladen (so geschehen am 15.12. 23:57).
-- Jetzt merkt sich das Konto beim Admin-Eingriff Prestige + Uhrzeit. Ein Upload mit mehr Prestige, als seitdem plausibel ist
-- (2 + 2 je Stunde, wie der Ranglisten-Deckel), wird als „konflikt“ abgelehnt, auch erzwungen. Das Gerät holt dann den Server-Stand.
-- Konten ohne Admin-Eingriff (admin_prestige null): keine Änderung. Nur Server, kein App-Update.
alter table public.idlechurch_konten add column if not exists admin_prestige integer;
alter table public.idlechurch_konten add column if not exists admin_prestige_zeit timestamptz;

create or replace function public.idlechurch_admin_stand_setzen(p_konto uuid, p_stand jsonb)
 returns bigint language plpgsql security definer set search_path to ''
as $function$
declare v_alt jsonb; v_alt_zeit bigint; v_prestige integer; v_zeit bigint := (extract(epoch from now()) * 1000)::bigint + 120000;
begin
  select spielstand, stand_zeit into v_alt, v_alt_zeit from public.idlechurch_konten where id = p_konto for update;
  if v_alt is not null and jsonb_typeof(v_alt) = 'object' then
    insert into public.idlechurch_spielstand_sicherungen (konto_id, spielstand, stand_zeit, grund) values (p_konto, v_alt, v_alt_zeit, 'vor_admin');
    delete from public.idlechurch_spielstand_sicherungen where konto_id = p_konto and grund = 'vor_admin' and id not in (
      select id from public.idlechurch_spielstand_sicherungen where konto_id = p_konto and grund = 'vor_admin' order by erstellt desc, id desc limit 10);
  end if;
  v_prestige := least(greatest(coalesce(floor(public.idlechurch_zahl(p_stand #> '{dauerhaft,prestige}')), 0), 0), 1000000)::integer;
  update public.idlechurch_konten set spielstand = p_stand, stand_zeit = v_zeit, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_prestige, prestige_anker_zeit = now(),
    admin_prestige = v_prestige, admin_prestige_zeit = now() where id = p_konto;
  return v_zeit;
end $function$;

create or replace function public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean default false)
 returns json language plpgsql security definer set search_path to ''
as $function$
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
  -- ab 1.5.2: nach einem Admin-Eingriff kein Stand mit unplausibel viel Prestige (auch nicht erzwungen)
  if v_admin is not null and v_admin_zeit is not null
    and coalesce(public.idlechurch_zahl(p_spielstand #> '{dauerhaft,prestige}'), 0)
      > v_admin + 2 + 2 * greatest(extract(epoch from now() - v_admin_zeit) / 3600, 0) then
    return json_build_object('fehler', 'konflikt', 'stand_zeit', v_alt);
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
