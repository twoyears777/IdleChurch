-- 1.22.0 Sicherheits-Check (22.12.2026, Go Lukas). Erst beim Release einspielen.
-- 1) Umzug: Bremse je IP beim Anlegen neuer Codes, Paket nur noch 24 h nach der Ankunft abholbar (danach geleert)
-- 2) Himmelfahrt: Höchstwert für gemeldete Höhen
-- 3) Alte Funktionen weg: Diamanttruhe (seit 0.67.0 entfernt), alte Aufruf-Varianten
-- 4) Diagnose-Schalter weg

-- ---------- 1) Umzug ----------
create or replace function public.idlechurch_umzug_ablegen(p_daten text, p_schluessel text, p_code text default null)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_code text; v_hash text;
begin
  if p_daten is null or length(p_daten) < 2 or length(p_daten) > 5000000 then return json_build_object('fehler', 'daten'); end if;
  if p_schluessel is null or length(p_schluessel) < 16 or length(p_schluessel) > 100 then return json_build_object('fehler', 'schluessel'); end if;
  v_hash := md5(p_schluessel);
  delete from public.idlechurch_umzug where aktualisiert < now() - interval '60 days';
  -- ab 1.22.0: angekommene Pakete nach 24 h leeren (Zeile bleibt für idlechurch_umzug_status)
  update public.idlechurch_umzug set daten = '' where angekommen < now() - interval '24 hours' and daten <> '';
  if p_code is not null then
    -- erneutes Ablegen = neuer Umzug: wieder abholbar
    update public.idlechurch_umzug set daten = p_daten, aktualisiert = now(), abgeholt = null, angekommen = null
      where code = public.idlechurch_umzug_code_sauber(p_code) and schluessel_hash = v_hash
      returning code into v_code;
    if v_code is not null then return json_build_object('code', v_code); end if;
  end if;
  -- ab 1.22.0: neue Codes höchstens 20 je Stunde und IP, 60 je Minute insgesamt (vorher 300, ohne IP-Bremse)
  if public.idlechurch_ip_grenze('umzug', 20, interval '1 hour') then return json_build_object('fehler', 'voll'); end if;
  if (select count(*) from public.idlechurch_umzug where erstellt > now() - interval '1 minute') > 60 then
    return json_build_object('fehler', 'voll');
  end if;
  for i in 1..10 loop
    v_code := public.idlechurch_umzug_neuer_code();
    begin
      insert into public.idlechurch_umzug (code, schluessel_hash, daten) values (v_code, v_hash, p_daten);
      return json_build_object('code', v_code);
    exception when unique_violation then null;
    end;
  end loop;
  return json_build_object('fehler', 'voll');
end $function$;

create or replace function public.idlechurch_umzug_holen(p_code text)
returns json language plpgsql security definer set search_path to '' as $function$
declare u public.idlechurch_umzug;
begin
  -- ab 1.22.0: nach der Ankunft nur noch 24 h abholbar (das Paket enthält die Konto-Anmeldung)
  update public.idlechurch_umzug set abgeholt = now(), abgeholt_anzahl = abgeholt_anzahl + 1
    where code = public.idlechurch_umzug_code_sauber(p_code) and aktualisiert > now() - interval '60 days'
      and daten <> '' and (angekommen is null or angekommen > now() - interval '24 hours')
    returning * into u;
  if u.code is null then return json_build_object('fehler', 'unbekannt'); end if;
  return json_build_object('daten', u.daten, 'zeit', floor(extract(epoch from u.aktualisiert) * 1000));
end $function$;

update public.idlechurch_umzug set daten = '' where angekommen < now() - interval '24 hours' and daten <> '';

-- ---------- 2) Himmelfahrt ----------
-- Höchstwert 20 000 m (Vorschlag Claude: gut 5× der Bestwert vom 22.12.2026, rund 13 min fehlerfrei bei Höchsttempo; vorher 1 000 000)
create or replace function public.idlechurch_himmelfahrt_melden(p_token text, p_hoehe integer)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_hoehe is null or p_hoehe < 1 or p_hoehe > 20000 then return json_build_object('fehler', 'wert'); end if;
  insert into public.idlechurch_himmelfahrt (konto_id, hoehe) values (v_konto, p_hoehe)
    on conflict (konto_id) do update set hoehe = greatest(public.idlechurch_himmelfahrt.hoehe, excluded.hoehe), aktualisiert = now()
    where public.idlechurch_himmelfahrt.aktualisiert < now() - interval '20 seconds';
  -- ab 1.22.0: von der 20-Sekunden-Bremse verworfen → ehrlich sagen, das Spiel sendet später nach
  if not found then return json_build_object('fehler', 'zu_frueh'); end if;
  return json_build_object('ok', true);
end $function$;

-- Event-Sterne: gleiche ehrliche Antwort bei der 20-Sekunden-Bremse (sonst unverändert)
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
returns json language plpgsql security definer set search_path to '' as $function$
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
  if not found then return json_build_object('fehler', 'zu_frueh'); end if;
  return json_build_object('ok', true);
end $function$;

-- ---------- 3) Alte Funktionen ----------
-- Tabelle idlechurch_diamant_versuche bleibt (Daten), nur die offenen Aufrufe fallen weg
drop function if exists public.idlechurch_diamant_top3();
drop function if exists public.idlechurch_diamant_versuch(text, text);
-- alte Varianten (Clients vor 0.38.0 bzw. vor der anonymen Prestige-Zeit)
drop function if exists public.idlechurch_feedback_senden(text, text, text, text);
drop function if exists public.idlechurch_prestige_zeit_melden(text, text, integer, numeric, numeric, text);

-- ---------- 4) Diagnose-Schalter ----------
delete from public.idlechurch_schalter where name in ('diagmelder', 'diagwelt', 'diagruhe', 'diagstill', 'diagstarr', 'diagbilder', 'diagbericht');
