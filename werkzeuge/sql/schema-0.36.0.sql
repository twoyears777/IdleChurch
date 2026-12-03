-- Idle Church – Schema-Export nach Release 0.36.0 (03.12.2026), nur Struktur, nur lesen/nachschlagen – NICHT ausführen. Erzeugt aus Supabase-Projekt manna.
-- Quelle: information_schema / pg_catalog, Schema public, Objekte mit Präfix idlechurch_. Keine Daten exportiert.
-- Geheimnisse: keine gefunden. Vault-Namen (idlechurch_ntfy_thema, idlechurch_ntfy_token) stehen nur als Namen in Funktionstexten, Werte nicht enthalten.

-- ============================================================
-- TABELLEN (13)
-- ============================================================

create table public.idlechurch_anmelde_versuche (
  konto_id uuid not null,
  ip text not null,
  fehlversuche integer not null default 0,
  sperren integer not null default 0,
  gesperrt_bis timestamptz,
  aktualisiert timestamptz not null default now(),
  constraint idlechurch_anmelde_versuche_pkey primary key (konto_id, ip),
  constraint idlechurch_anmelde_versuche_konto_id_fkey foreign key (konto_id) references public.idlechurch_konten(id) on delete cascade
);

create table public.idlechurch_event_rangliste (
  event_id text not null,
  konto_id uuid not null,
  sterne double precision not null default 0,
  aktualisiert timestamptz not null default now(),
  abgeholt timestamptz,
  constraint idlechurch_event_rangliste_pkey primary key (event_id, konto_id),
  constraint idlechurch_event_rangliste_event_id_fkey foreign key (event_id) references public.idlechurch_events(id) on delete cascade,
  constraint idlechurch_event_rangliste_konto_id_fkey foreign key (konto_id) references public.idlechurch_konten(id) on delete cascade,
  constraint idlechurch_event_rangliste_sterne_check check (sterne >= 0)
);

create table public.idlechurch_events (
  id text not null,
  rangliste_ende timestamptz not null,
  ende timestamptz not null,
  belohnung_bis timestamptz,
  start timestamptz,
  constraint idlechurch_events_pkey primary key (id)
);

create table public.idlechurch_feedback (
  id bigint not null,
  konto_id uuid not null,
  art text not null,
  text text not null,
  version text not null default ''::text,
  erstellt timestamptz not null default now(),
  erledigt boolean not null default false,
  constraint idlechurch_feedback_pkey primary key (id),
  constraint idlechurch_feedback_konto_id_fkey foreign key (konto_id) references public.idlechurch_konten(id) on delete cascade,
  constraint idlechurch_feedback_art_check check (art = any (array['bug'::text, 'wunsch'::text])),
  constraint idlechurch_feedback_text_check check (char_length(text) >= 1 and char_length(text) <= 500),
  constraint idlechurch_feedback_version_check check (char_length(version) <= 20)
);

create table public.idlechurch_ip_log (
  art text not null,
  ip text not null,
  zeit timestamptz not null default now(),
  constraint idlechurch_ip_log_art_check check (art = any (array['fehlversuch'::text, 'registrierung'::text, 'feedback'::text]))
);

create table public.idlechurch_konten (
  id uuid not null default gen_random_uuid(),
  benutzername text not null,
  passwort_hash text,
  auth_id uuid,
  spielstand jsonb,
  stand_zeit bigint not null default 0,
  prestige integer not null default 0,
  fehlversuche integer not null default 0,
  gesperrt_bis timestamptz,
  erstellt timestamptz not null default now(),
  aktualisiert timestamptz not null default now(),
  sperren integer not null default 0,
  aus_rangliste boolean not null default false,
  prestige_anker integer,
  prestige_anker_zeit timestamptz,
  constraint idlechurch_konten_pkey primary key (id),
  constraint idlechurch_konten_auth_id_key unique (auth_id),
  constraint idlechurch_konten_auth_id_fkey foreign key (auth_id) references auth.users(id) on delete set null,
  constraint idlechurch_konten_benutzername_check check (benutzername ~ '^[A-Za-z0-9ÄÖÜäöüß_.-]{3,16}$'::text)
);

create table public.idlechurch_nutzung_meilensteine (
  tag date not null,
  version text not null,
  stufe integer not null,
  art text not null,
  ziel text not null,
  platz smallint not null,
  zeit_klasse integer not null,
  anzahl bigint not null default 0,
  aktiv_sek_summe double precision not null default 0,
  echt_sek_summe double precision not null default 0,
  segen_summe double precision not null default 0,
  karten_summe bigint not null default 0,
  constraint idlechurch_nutzung_meilensteine_pkey primary key (tag, version, stufe, art, ziel, platz, zeit_klasse)
);

create table public.idlechurch_nutzung_sitzungen (
  tag date not null,
  version text not null,
  stufe integer not null,
  klasse_sek integer not null,
  anzahl bigint not null default 0,
  sek_summe double precision not null default 0,
  constraint idlechurch_nutzung_sitzungen_pkey primary key (tag, version, stufe, klasse_sek)
);

create table public.idlechurch_nutzung_summen (
  tag date not null,
  version text not null,
  stufe integer not null,
  waehrung text not null,
  quelle text not null,
  richtung smallint not null,
  betrag double precision not null default 0,
  anzahl bigint not null default 0,
  constraint idlechurch_nutzung_summen_pkey primary key (tag, version, stufe, waehrung, quelle, richtung)
);

create table public.idlechurch_nutzung_takt (
  minute timestamptz not null,
  anzahl integer not null default 0,
  constraint idlechurch_nutzung_takt_pkey primary key (minute)
);

create table public.idlechurch_prestige_zeiten (
  id bigint not null,
  kennung text not null,
  name text not null,
  prestige_nr integer not null,
  echtzeit_h numeric not null,
  aktiv_h numeric not null,
  version text not null,
  erstellt timestamptz not null default now(),
  constraint idlechurch_prestige_zeiten_pkey primary key (id)
);

create table public.idlechurch_rangliste (
  kennung uuid not null,
  geheim_hash text not null,
  spitzname text not null,
  prestige integer not null default 0,
  aktualisiert timestamptz not null default now(),
  constraint idlechurch_rangliste_pkey primary key (kennung),
  constraint idlechurch_rangliste_prestige_check check (prestige >= 0),
  constraint idlechurch_rangliste_spitzname_check check (char_length(spitzname) >= 2 and char_length(spitzname) <= 16)
);

create table public.idlechurch_sitzungen (
  token_hash text not null,
  konto_id uuid not null,
  erstellt timestamptz not null default now(),
  zuletzt timestamptz not null default now(),
  constraint idlechurch_sitzungen_pkey primary key (token_hash),
  constraint idlechurch_sitzungen_konto_id_fkey foreign key (konto_id) references public.idlechurch_konten(id) on delete cascade
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
-- RLS ist auf allen 13 Tabellen aktiviert (relrowsecurity = true).
-- Es existieren KEINE Policies (pg_policies liefert leere Menge).
-- Zugriff erfolgt ausschließlich über die SECURITY-DEFINER-Funktionen unten.

alter table public.idlechurch_anmelde_versuche enable row level security;
alter table public.idlechurch_event_rangliste enable row level security;
alter table public.idlechurch_events enable row level security;
alter table public.idlechurch_feedback enable row level security;
alter table public.idlechurch_ip_log enable row level security;
alter table public.idlechurch_konten enable row level security;
alter table public.idlechurch_nutzung_meilensteine enable row level security;
alter table public.idlechurch_nutzung_sitzungen enable row level security;
alter table public.idlechurch_nutzung_summen enable row level security;
alter table public.idlechurch_nutzung_takt enable row level security;
alter table public.idlechurch_prestige_zeiten enable row level security;
alter table public.idlechurch_rangliste enable row level security;
alter table public.idlechurch_sitzungen enable row level security;

-- ============================================================
-- FUNKTIONEN (18), wörtlich aus pg_get_functiondef
-- ============================================================

CREATE OR REPLACE FUNCTION public.idlechurch_abmelden(p_token text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  delete from public.idlechurch_sitzungen where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
$function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_anmelden(p_benutzername text, p_passwort text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_event_belohnung(p_token text, p_event text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_event_belohnung_abholen(p_token text, p_event text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v json := public.idlechurch_event_belohnung(p_token, p_event); v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v->>'fehler' is not null then return v; end if;
  if (v->>'abgeholt')::boolean then return json_build_object('fehler', 'abgeholt'); end if;
  update public.idlechurch_event_rangliste set abgeholt = now() where event_id = p_event and konto_id = v_konto and abgeholt is null;
  if not found then return json_build_object('fehler', 'abgeholt'); end if;
  return json_build_object('ok', true, 'platz', (v->>'platz')::bigint);
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_event_rangliste_lesen(p_token text, p_event text, p_anzahl integer)
 RETURNS TABLE(platz bigint, spitzname text, sterne double precision, ich boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  liste as (
    select rank() over (order by r.sterne desc) as platz, k.benutzername as spitzname, r.sterne, r.konto_id
    from public.idlechurch_event_rangliste r join public.idlechurch_konten k on k.id = r.konto_id
    where r.event_id = p_event and r.sterne > 0 and not k.aus_rangliste
  )
  select l.platz, l.spitzname, l.sterne, (l.konto_id = (select id from ich)) as ich from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or l.konto_id = (select id from ich)
  order by l.platz;
$function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_feedback_push()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_thema text; v_token text; v_kopf jsonb := jsonb_build_object('Content-Type', 'application/json');
begin
  select s.decrypted_secret into v_thema from vault.decrypted_secrets s where s.name = 'idlechurch_ntfy_thema';
  if coalesce(v_thema, '') = '' then return new; end if;
  select s.decrypted_secret into v_token from vault.decrypted_secrets s where s.name = 'idlechurch_ntfy_token';
  if coalesce(v_token, '') <> '' then v_kopf := v_kopf || jsonb_build_object('Authorization', 'Bearer ' || btrim(v_token)); end if;
  perform net.http_post(
    url := 'https://ntfy.sh/',
    headers := v_kopf,
    body := jsonb_build_object(
      'topic', v_thema, 'title', 'Idle Church',
      'message', 'Neues Feedback: ' || case new.art when 'bug' then 'Bug' else 'Wunsch' end
    )
  );
  return new;
exception when others then
  return new;
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_ip_hash()
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare h json; v text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  -- Review 0.36.0: vom Client gesetzte X-Forwarded-For-Einträge stehen vorne → den letzten (vom Proxy angehängten) nehmen
  v := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', btrim(reverse(split_part(reverse(coalesce(h->>'x-forwarded-for', '')), ',', 1))));
  if v is null or v = '' then return 'unbekannt'; end if;
  return encode(extensions.digest('idlechurch:' || v, 'sha256'), 'hex');
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_konto_von(p_token text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_konto uuid;
begin
  if p_token is null or char_length(p_token) <> 64 then return null; end if;
  update public.idlechurch_sitzungen set zuletzt = now()
    where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
      and zuletzt > now() - interval '365 days'
    returning konto_id into v_konto;
  return v_konto;
end $function$
;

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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_prestige_zeit_melden(p_kennung text, p_name text, p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  if (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 minute') >= 30
     or (select count(*) from public.idlechurch_prestige_zeiten where erstellt > now() - interval '1 day') >= 2000 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_prestige_zeiten (kennung, name, prestige_nr, echtzeit_h, aktiv_h, version)
    values (v_kennung, v_name, p_prestige, p_echtzeit_h, p_aktiv_h, p_version);
  return json_build_object('ok', true);
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_profil(p_name text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_rangliste_konten(p_token text DEFAULT NULL::text, p_anzahl integer DEFAULT 50)
 RETURNS TABLE(platz bigint, spitzname text, prestige integer, ich boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_registrieren(p_benutzername text, p_passwort text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_sitzung_neu(p_konto uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into public.idlechurch_sitzungen (token_hash, konto_id)
  values (encode(extensions.digest(v_token, 'sha256'), 'hex'), p_konto);
  -- höchstens 20 Geräte pro Konto: älteste Sitzungen fallen weg
  delete from public.idlechurch_sitzungen where konto_id = p_konto and token_hash in (
    select token_hash from public.idlechurch_sitzungen where konto_id = p_konto order by zuletzt desc offset 20);
  return v_token;
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_spielstand_laden(p_token text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); k public.idlechurch_konten;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into k from public.idlechurch_konten where id = v_konto;
  return json_build_object('benutzername', k.benutzername, 'spielstand', k.spielstand, 'stand_zeit', k.stand_zeit);
end $function$
;

CREATE OR REPLACE FUNCTION public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean DEFAULT false)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

-- ============================================================
-- RECHTE AN FUNKTIONEN (nur Kommentar, Stand 0.36.0)
-- Spalte "darf": Rollen mit EXECUTE-Recht. NULL = keine der drei Rollen (anon, authenticated, service_role).
-- ============================================================
-- funktion                                                                          | darf
-- idlechurch_abmelden(p_token text)                                                 | anon, authenticated
-- idlechurch_anmelden(p_benutzername text, p_passwort text)                         | anon, authenticated
-- idlechurch_event_belohnung(p_token text, p_event text)                            | anon, authenticated
-- idlechurch_event_belohnung_abholen(p_token text, p_event text)                    | anon, authenticated
-- idlechurch_event_rangliste_lesen(p_token text, p_event text, p_anzahl integer)    | anon, authenticated
-- idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision) | anon, authenticated
-- idlechurch_feedback_push()                                                        | (keine – Trigger-Funktion)
-- idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text) | anon, authenticated
-- idlechurch_ip_hash()                                                              | (keine – Hilfsfunktion)
-- idlechurch_konto_von(p_token text)                                                | (keine – Hilfsfunktion)
-- idlechurch_nutzung_melden(p_version text, p_stufe integer, p_summen jsonb, p_meilensteine jsonb, p_sitzungen jsonb) | anon, authenticated
-- idlechurch_prestige_zeit_melden(p_kennung text, p_name text, p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text) | anon, authenticated
-- idlechurch_profil(p_name text)                                                    | anon, authenticated
-- idlechurch_rangliste_konten(p_token text, p_anzahl integer)                       | anon, authenticated
-- idlechurch_registrieren(p_benutzername text, p_passwort text)                     | anon, authenticated
-- idlechurch_sitzung_neu(p_konto uuid)                                              | (keine – Hilfsfunktion)
-- idlechurch_spielstand_laden(p_token text)                                         | anon, authenticated
-- idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean) | anon, authenticated

-- ============================================================
-- TRIGGER (1)
-- ============================================================
-- Tabelle idlechurch_feedback, AFTER INSERT, FOR EACH ... EXECUTE FUNCTION idlechurch_feedback_push()
create trigger idlechurch_feedback_push
  after insert on public.idlechurch_feedback
  execute function public.idlechurch_feedback_push();
