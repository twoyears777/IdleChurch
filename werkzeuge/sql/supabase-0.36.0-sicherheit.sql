-- Idle Church 0.36.0 – Sicherheit aus der Aufräum-Analyse (03.12.2026). Erst beim Release anwenden. Mehrfach ausführbar.
-- Alle Grenzen: Vorschlag Claude (Live-Werte am 03.12.2026: max. Prestige 11, schnellster Prestige 2,3 h, Spielstand ≤ 7 KB,
-- Event-Sterne Platz 1 ≈ 2,6e10 nach ~2,5 Tagen).
--  S3: Ranglisten-Plausibilität – Prestige und Event-Sterne werden auf eine Obergrenze nach vergangener Zeit gekappt
--      (der Spielstand selbst bleibt unverändert, nur die Ranglisten-Zahl). Admin: Spalte aus_rangliste (siehe admin.sql).
--  S4: Login-Fehlversuche je Konto UND Gerät (IP-Hash) statt nur je Konto → Fremde können kein Konto mehr aussperren.
--      Zusätzlich: je IP höchstens 30 Fehlversuche/h über alle Konten; je Konto weich 200 Fehlversuche/h über alle IPs.
--  S5: Registrierung je IP 5/h (Gesamtgrenze 200/10 min statt 30), Feedback je IP 10/h, Spielstand max. 50 KB (vorher 200 KB).
--  S9: alte Funktionen idlechurch_eintragen, idlechurch_rangliste_lesen (alte Rangliste, seit 0.22.1 gesperrt) und
--      idlechurch_email_anmelden (E-Mail-Login aus) gelöscht. Die alte Tabelle idlechurch_rangliste bleibt (Daten, Lukas entscheidet).
-- IP-Adressen werden nur als SHA-256-Hash gespeichert und nach 1 Tag gelöscht.

-- ---------- Hilfen ----------
create or replace function public.idlechurch_ip_hash()
 returns text language plpgsql stable security definer set search_path to ''
as $function$
declare h json; v text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  -- Review 0.36.0: vom Client gesetzte X-Forwarded-For-Einträge stehen vorne → den letzten (vom Proxy angehängten) nehmen
  v := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', btrim(reverse(split_part(reverse(coalesce(h->>'x-forwarded-for', '')), ',', 1))));
  if v is null or v = '' then return 'unbekannt'; end if;
  return encode(extensions.digest('idlechurch:' || v, 'sha256'), 'hex');
end $function$;
revoke all on function public.idlechurch_ip_hash() from public, anon, authenticated;

create table if not exists public.idlechurch_anmelde_versuche (
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  ip text not null,
  fehlversuche integer not null default 0,
  sperren integer not null default 0,
  gesperrt_bis timestamptz,
  aktualisiert timestamptz not null default now(),
  primary key (konto_id, ip)
);
alter table public.idlechurch_anmelde_versuche enable row level security;
create table if not exists public.idlechurch_ip_log (
  art text not null check (art in ('fehlversuch', 'registrierung', 'feedback')),
  ip text not null,
  zeit timestamptz not null default now()
);
create index if not exists idlechurch_ip_log_suche on public.idlechurch_ip_log (art, ip, zeit);
alter table public.idlechurch_ip_log enable row level security;
revoke all on public.idlechurch_anmelde_versuche, public.idlechurch_ip_log from anon, authenticated;

alter table public.idlechurch_konten add column if not exists aus_rangliste boolean not null default false;
-- Review 0.36.0: Anker für die Prestige-Grenze (Stand und Zeit zu Beginn des laufenden Stunden-Fensters)
alter table public.idlechurch_konten add column if not exists prestige_anker integer;
alter table public.idlechurch_konten add column if not exists prestige_anker_zeit timestamptz;
-- Event-Start für die Sterne-Grenze (S3)
alter table public.idlechurch_events add column if not exists start timestamptz;
update public.idlechurch_events set start = '2026-12-01T00:00:00+01:00' where id = 'weihnachten-2026' and start is null;

-- ---------- S4: Anmelden ----------
create or replace function public.idlechurch_anmelden(p_benutzername text, p_passwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare k public.idlechurch_konten; v public.idlechurch_anmelde_versuche; v_ip text := public.idlechurch_ip_hash(); v_sperren integer;
begin
  delete from public.idlechurch_ip_log where zeit < now() - interval '1 day';
  delete from public.idlechurch_anmelde_versuche where aktualisiert < now() - interval '1 day' and (gesperrt_bis is null or gesperrt_bis < now());
  select * into k from public.idlechurch_konten where lower(benutzername) = lower(btrim(coalesce(p_benutzername, '')));
  -- je IP über alle Konten (Durchprobieren vieler Namen)
  if v_ip <> 'unbekannt' and (select count(*) from public.idlechurch_ip_log where art = 'fehlversuch' and ip = v_ip and zeit > now() - interval '1 hour') >= 100 then -- Review 0.36.0: 100 statt 30 (geteiltes WLAN/Mobilfunk)
    return json_build_object('fehler', 'gesperrt');
  end if;
  if k.id is null or k.passwort_hash is null then
    perform extensions.crypt(coalesce(p_passwort, ''), extensions.gen_salt('bf')); -- gleiche Antwortzeit
    insert into public.idlechurch_ip_log (art, ip) values ('fehlversuch', v_ip);
    return json_build_object('fehler', 'falsch');
  end if;
  -- Sperre je Konto+Gerät; dazu die alte Konto-Sperre nur noch als weiche Gesamtgrenze (viele Geräte gleichzeitig)
  select * into v from public.idlechurch_anmelde_versuche where konto_id = k.id and ip = v_ip;
  if (v.gesperrt_bis is not null and v.gesperrt_bis > now()) or (k.gesperrt_bis is not null and k.gesperrt_bis > now()) then
    return json_build_object('fehler', 'gesperrt');
  end if;
  if char_length(coalesce(p_passwort, '')) > 100 or k.passwort_hash <> extensions.crypt(coalesce(p_passwort, ''), k.passwort_hash) then
    insert into public.idlechurch_ip_log (art, ip) values ('fehlversuch', v_ip);
    if coalesce(v.fehlversuche, 0) + 1 >= 5 then
      v_sperren := case when v.gesperrt_bis is null or v.gesperrt_bis < now() - interval '24 hours' then 1 else v.sperren + 1 end;
      insert into public.idlechurch_anmelde_versuche as a (konto_id, ip, fehlversuche, sperren, gesperrt_bis)
        values (k.id, v_ip, 0, v_sperren, now() + case v_sperren when 1 then interval '5 minutes' when 2 then interval '15 minutes' else interval '1 hour' end)
        on conflict (konto_id, ip) do update set fehlversuche = 0, sperren = excluded.sperren, gesperrt_bis = excluded.gesperrt_bis, aktualisiert = now();
    else
      insert into public.idlechurch_anmelde_versuche as a (konto_id, ip, fehlversuche) values (k.id, v_ip, 1)
        on conflict (konto_id, ip) do update set fehlversuche = a.fehlversuche + 1, aktualisiert = now();
    end if;
    update public.idlechurch_konten set fehlversuche = fehlversuche + 1 where id = k.id;
    if k.fehlversuche + 1 >= 50 then -- Konto-Grenze unabhängig von der IP (Review 0.36.0: 50 statt 200, falls IPs gefälscht werden)
      update public.idlechurch_konten set fehlversuche = 0, gesperrt_bis = now() + interval '15 minutes' where id = k.id;
    end if;
    return json_build_object('fehler', 'falsch');
  end if;
  delete from public.idlechurch_anmelde_versuche where konto_id = k.id and ip = v_ip;
  update public.idlechurch_konten set fehlversuche = 0, sperren = 0, gesperrt_bis = null where id = k.id;
  return json_build_object('token', public.idlechurch_sitzung_neu(k.id), 'benutzername', k.benutzername);
end $function$;
-- Zähler der weichen Konto-Grenze stündlich vergessen: bei jedem Login-Versuch prüfen wäre teuer → beim Anmelden selbst zurücksetzen
-- (oben: Erfolg setzt 0). Alte Konto-Sperren aus 0.35 laufen von selbst ab.

-- ---------- S5: Registrieren ----------
create or replace function public.idlechurch_registrieren(p_benutzername text, p_passwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_name text := btrim(coalesce(p_benutzername, '')); v_id uuid; v_ip text := public.idlechurch_ip_hash();
begin
  if v_name !~ '^[A-Za-z0-9ÄÖÜäöüß_.-]{3,16}$' then return json_build_object('fehler', 'name_ungueltig'); end if;
  if char_length(coalesce(p_passwort, '')) < 8 or char_length(p_passwort) > 100 then return json_build_object('fehler', 'passwort_kurz'); end if;
  if v_ip <> 'unbekannt' and (select count(*) from public.idlechurch_ip_log where art = 'registrierung' and ip = v_ip and zeit > now() - interval '1 hour') >= 20 then -- Review 0.36.0: 20 statt 5 (Gemeindeabend)
    return json_build_object('fehler', 'zu_oft');
  end if;
  if (select count(*) from public.idlechurch_konten where erstellt > now() - interval '10 minutes') >= 200 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  if exists (select 1 from public.idlechurch_konten where lower(benutzername) = lower(v_name)) then
    return json_build_object('fehler', 'name_vergeben');
  end if;
  insert into public.idlechurch_konten (benutzername, passwort_hash)
    values (v_name, extensions.crypt(p_passwort, extensions.gen_salt('bf')))
    returning id into v_id;
  insert into public.idlechurch_ip_log (art, ip) values ('registrierung', v_ip);
  return json_build_object('token', public.idlechurch_sitzung_neu(v_id), 'benutzername', v_name);
exception when unique_violation then
  return json_build_object('fehler', 'name_vergeben');
end $function$;

-- ---------- S5: Feedback je IP ----------
create or replace function public.idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_text text := btrim(coalesce(p_text, '')); v_ip text := public.idlechurch_ip_hash();
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_art is null or p_art not in ('bug', 'wunsch') then return json_build_object('fehler', 'art'); end if;
  if char_length(v_text) < 1 or char_length(v_text) > 500 then return json_build_object('fehler', 'text'); end if;
  if (select count(*) from public.idlechurch_feedback where konto_id = v_konto and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  if v_ip <> 'unbekannt' and (select count(*) from public.idlechurch_ip_log where art = 'feedback' and ip = v_ip and zeit > now() - interval '1 hour') >= 10 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_feedback (konto_id, art, text, version)
    values (v_konto, p_art, v_text, left(coalesce(p_version, ''), 20));
  insert into public.idlechurch_ip_log (art, ip) values ('feedback', v_ip);
  return json_build_object('ok', true);
end $function$;

-- ---------- S3 + S5: Spielstand speichern (Prestige-Plausibilität, 50 KB) ----------
create or replace function public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean DEFAULT false)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_alt bigint; v_p jsonb; v_prestige integer := 0;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_zeit bigint;
  v_alt_prestige integer; v_alt_akt timestamptz; v_grenze numeric; v_anker integer; v_anker_zeit timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object'
    or jsonb_typeof(p_spielstand -> 'lauf') <> 'object' or jsonb_typeof(p_spielstand -> 'dauerhaft') <> 'object'
    or p_zeit is null or p_zeit <= 0 then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if octet_length(p_spielstand::text) > 50000 then return json_build_object('fehler', 'zu_gross'); end if; -- ab 0.36.0 (S5)
  v_zeit := case when p_zeit > v_jetzt + 86400000 then v_jetzt else p_zeit end;
  select stand_zeit, prestige, aktualisiert, prestige_anker, prestige_anker_zeit into v_alt, v_alt_prestige, v_alt_akt, v_anker, v_anker_zeit
    from public.idlechurch_konten where id = v_konto for update;
  if v_alt > coalesce(p_basis, 0) and not coalesce(p_erzwingen, false) then
    return json_build_object('fehler', 'konflikt', 'stand_zeit', v_alt);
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

-- ---------- S3: Event-Sterne ----------
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; r public.idlechurch_event_rangliste;
  v_h double precision; v_grenze double precision; v_sterne double precision;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if now() >= e.rangliste_ende then return json_build_object('fehler', 'vorbei'); end if;
  if p_sterne is null or p_sterne < 0 or p_sterne = 'Infinity'::double precision or p_sterne <> p_sterne then return json_build_object('fehler', 'wert'); end if;
  select * into r from public.idlechurch_event_rangliste where event_id = p_event and konto_id = v_konto;
  -- ab 0.36.0 (S3): höchstens 10^(6 + 0,3 × Stunden seit Event-Start) und je Meldung höchstens das 10^(2 + 0,3 × Stunden)-fache
  -- des letzten Werts (mind. 1e6). Echte Werte liegen weit darunter; Fälschungen bis 1e308 werden gekappt.
  v_h := greatest(extract(epoch from now() - coalesce(e.start, e.rangliste_ende - interval '30 days')) / 3600, 0);
  v_grenze := power(10::double precision, least(6 + 0.3 * v_h, 300));
  if r.konto_id is not null then
    v_grenze := least(v_grenze, greatest(r.sterne, 1e6) * power(10::double precision,
      least(2 + 0.3 * greatest(extract(epoch from now() - r.aktualisiert) / 3600, 0), 300)));
  end if;
  v_sterne := least(p_sterne, v_grenze);
  insert into public.idlechurch_event_rangliste (event_id, konto_id, sterne) values (p_event, v_konto, v_sterne)
    on conflict (event_id, konto_id) do update set sterne = greatest(public.idlechurch_event_rangliste.sterne, excluded.sterne), aktualisiert = now()
    where public.idlechurch_event_rangliste.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;

-- ---------- S3: Admin-Schalter in den Ranglisten beachten ----------
create or replace function public.idlechurch_rangliste_konten(p_token text DEFAULT NULL::text, p_anzahl integer DEFAULT 50)
 returns table(platz bigint, spitzname text, prestige integer, ich boolean)
 language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  return query
  with r as (
    select k.id, k.benutzername, k.prestige,
      rank() over (order by k.prestige desc) as platz,
      row_number() over (order by k.prestige desc, k.aktualisiert asc) as nr
    from public.idlechurch_konten k where k.spielstand is not null and not k.aus_rangliste
  )
  select r.platz, r.benutzername, r.prestige, (r.id = v_konto)
  from r where r.nr <= least(greatest(coalesce(p_anzahl, 50), 1), 100) or r.id = v_konto
  order by r.nr;
end $function$;

create or replace function public.idlechurch_event_rangliste_lesen(p_token text, p_event text, p_anzahl integer)
 returns table(platz bigint, spitzname text, sterne double precision, ich boolean)
 language sql security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  liste as (
    select rank() over (order by r.sterne desc) as platz, k.benutzername as spitzname, r.sterne, r.konto_id
    from public.idlechurch_event_rangliste r join public.idlechurch_konten k on k.id = r.konto_id
    where r.event_id = p_event and r.sterne > 0 and not k.aus_rangliste
  )
  select l.platz, l.spitzname, l.sterne, (l.konto_id = (select id from ich)) as ich from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or l.konto_id = (select id from ich)
  order by l.platz;
$function$;

-- Belohnungs-Platz: ohne ausgeschlossene Konten (sonst bekäme ein Schummler noch die Platz-Belohnung)
create or replace function public.idlechurch_event_belohnung(p_token text, p_event text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; v_platz bigint; v_abgeholt timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if now() < e.rangliste_ende then return json_build_object('fehler', 'noch_nicht'); end if;
  if now() >= coalesce(e.belohnung_bis, e.ende) then return json_build_object('fehler', 'vorbei'); end if;
  select x.platz, x.abgeholt into v_platz, v_abgeholt from (
    select r.konto_id, r.abgeholt, rank() over (order by r.sterne desc) as platz
    from public.idlechurch_event_rangliste r join public.idlechurch_konten k on k.id = r.konto_id
    where r.event_id = p_event and r.sterne > 0 and not k.aus_rangliste) x where x.konto_id = v_konto;
  if v_platz is null then return json_build_object('fehler', 'nicht_dabei'); end if;
  return json_build_object('platz', v_platz, 'abgeholt', v_abgeholt is not null);
end $function$;

create or replace function public.idlechurch_profil(p_name text)
 returns json language sql stable security definer set search_path to ''
as $function$
  with r as (
    select k.benutzername, k.prestige, k.spielstand, rank() over (order by k.prestige desc) as platz
    from public.idlechurch_konten k where k.spielstand is not null and not k.aus_rangliste
  )
  select json_build_object(
    'name', r.benutzername, 'prestige', r.prestige, 'platz', r.platz,
    'stufen', (
      select coalesce(sum(case when jsonb_typeof(e.value -> 'stufe') = 'number' then (e.value ->> 'stufe')::numeric else 0 end), 0)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{lauf,ministries}') = 'object' then r.spielstand #> '{lauf,ministries}' else '{}'::jsonb end) e
    ),
    'ministries', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,karten}') = 'object' then r.spielstand #> '{dauerhaft,karten}' else '{}'::jsonb end) e
      where e.value ->> 'frei' = 'true' and jsonb_typeof(e.value -> 'level') = 'number'
    ),
    'charaktere', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,mitarbeiter}') = 'object' then r.spielstand #> '{dauerhaft,mitarbeiter}' else '{}'::jsonb end) e
      where jsonb_typeof(e.value -> 'level') = 'number'
    )
  )
  from r where lower(r.benutzername) = lower(btrim(coalesce(p_name, ''))) limit 1;
$function$;

-- ---------- S9: alte Funktionen löschen ----------
drop function if exists public.idlechurch_eintragen(uuid, text, text, integer);
drop function if exists public.idlechurch_rangliste_lesen(uuid, integer);
drop function if exists public.idlechurch_email_anmelden(text);
