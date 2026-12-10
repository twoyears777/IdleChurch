-- Idle Church 0.81.0 – Admin-Panel (Wunsch Lukas 10.12.2026: „umfangreich, für Desktop, aber sicher – möglichst viel ohne Claude“).
-- Rein additiv: neue Tabellen/Spalten/Funktionen; ältere Spiel-Versionen merken nichts davon. Vor dem Push auf main einspielen.
-- Sicherheit (Vorschlag Claude, Lukas 2a):
--   * Admin = Konto in idlechurch_admins (nur per SQL eintragbar, nie über das Panel).
--   * Login mit Spiel-Name + Passwort (gleiche Sperren wie im Spiel + eigene Grenze 10 Fehlversuche/Stunde je Gerät).
--     Die dabei entstehende Spiel-Sitzung wird sofort gelöscht; Admin bekommt eine eigene Sitzung (8 h, 2 h ohne Aktion).
--     Nicht-Admins bekommen dieselbe Antwort wie bei falschem Passwort.
--   * Alles Weitere über EINE Funktion idlechurch_admin(token, aktion, daten), die jedes Mal die Admin-Sitzung prüft.
--     Jede Änderung steht im Protokoll idlechurch_admin_log.
--   * Notbremse: Schalter 'admin' = 'aus' → alle Admin-Aufrufe werden abgelehnt (wieder an nur per SQL):
--       update public.idlechurch_schalter set stufe = 'an' where name = 'admin';
-- Admin eintragen (NAME ersetzen, nicht ins Repo schreiben):
--   insert into public.idlechurch_admins (konto_id) select id from public.idlechurch_konten where lower(benutzername) = lower('NAME');
-- Alle Admin-Sitzungen beenden (z. B. Gerät verloren):  delete from public.idlechurch_admin_sitzungen;

-- ---------- Tabellen ----------
create table if not exists public.idlechurch_admins (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  erstellt timestamptz not null default now()
);
create table if not exists public.idlechurch_admin_sitzungen (
  token_hash text primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  erstellt timestamptz not null default now(),
  zuletzt timestamptz not null default now()
);
create table if not exists public.idlechurch_admin_log (
  id bigint generated always as identity primary key,
  konto_id uuid,
  aktion text not null,
  ziel text not null default '',
  daten jsonb not null default '{}'::jsonb,
  zeit timestamptz not null default now()
);
alter table public.idlechurch_admins enable row level security;
alter table public.idlechurch_admin_sitzungen enable row level security;
alter table public.idlechurch_admin_log enable row level security;
revoke all on table public.idlechurch_admins, public.idlechurch_admin_sitzungen, public.idlechurch_admin_log from anon, authenticated;

-- Schalter: was er macht + wann zum ersten Mal für alle freigegeben (null + 'tester' = „Neu“ im Panel)
alter table public.idlechurch_schalter add column if not exists beschreibung text not null default '';
alter table public.idlechurch_schalter add column if not exists freigegeben timestamptz;
update public.idlechurch_schalter set freigegeben = geaendert where stufe = 'an' and freigegeben is null;
update public.idlechurch_schalter s set beschreibung = b.t from (values
  ('nachtvoegel', 'Zwischen 22 und 6 Uhr (Server-Zeit) können die 6 nachtaktiven Vögel erscheinen. Aus: keine Nachtvögel.'),
  ('daemmerungsvoegel', 'Von 6–8 und 20–22 Uhr können die 6 dämmerungsaktiven Vögel erscheinen. Aus: keine Dämmerungsvögel.'),
  ('partyvoegel', 'Auf der Map der 48-Stunden-Events fliegen die 6 Party-Vögel. Aus: dort fliegen keine Vögel.'),
  ('neuigkeiten', 'Großes Fenster „Neuigkeiten“ nach einem Update. Aus: nur der kleine Hinweis „Spiel aktualisiert“.'),
  ('gespraech', 'Sprechende Charaktere: KI-Sprechblasen der Figuren auf dem Feld. Aus: keine Blasen, keine KI-Kosten.'),
  ('passbonus', 'Bonusstufen im Pass nach Stufe 25 (je Stufe 6 oder 7 Segen). Aus: Bonus-Zeile verschwindet.'),
  ('tagnacht', 'Tag-Nacht-Rhythmus: die normale Welt wird in der Dämmerung (6–8, 20–22 Uhr) rötlich und nachts (22–6 Uhr) dunkler mit Sternen. Aus: immer Tag.'),
  ('event:weihnachten-2026', 'Event Weihnachten 2026 (Knopf, Event-Lauf, Rangliste). Aus: Event für alle weg.'),
  ('event:rave-2026', 'Event Rave Night 2026. Aus: Event für alle weg.'),
  ('event:eisdisco-2026', 'Event Eisdisco 2026. Aus: Event für alle weg.')
) as b(n, t) where s.name = b.n and s.beschreibung = '';
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('admin', 'an', 'Notbremse Admin-Panel (0.81.0)', 'Aus: das Admin-Panel lehnt alles ab (auch dich). Wieder an nur per SQL bzw. über Claude.', now()),
  ('eventzeiten', 'tester', 'Event-Zeiten aus dem Admin-Panel (0.81.0)',
   'Das Spiel übernimmt Event-Zeiten, die du im Admin-Panel geändert hast (Start, Ende, Rangliste, Belohnung, Test, Ankündigung). Aus: es gelten die Zeiten aus dem Code.', null)
on conflict (name) do nothing;

-- Der Notbremsen-Schalter geht das Spiel nichts an
create or replace function public.idlechurch_schalter_lesen()
 returns json language sql stable security definer set search_path to ''
as $function$
  select coalesce(json_object_agg(name, case stufe when 'an' then to_json(true) when 'aus' then to_json(false)
    else to_json('tester'::text) end), '{}'::json) from public.idlechurch_schalter where name <> 'admin';
$function$;

-- Feedback: Notiz zum Erledigen
alter table public.idlechurch_feedback add column if not exists notiz text not null default '';

-- Events: Zeiten aus dem Panel (das Spiel übernimmt sie nur, wenn zeiten_geaendert gesetzt und Schalter 'eventzeiten' an ist)
alter table public.idlechurch_events add column if not exists test_start timestamptz;
alter table public.idlechurch_events add column if not exists ankuendigung_ab timestamptz;
alter table public.idlechurch_events add column if not exists zeiten_geaendert timestamptz;

create or replace function public.idlechurch_eventzeiten_lesen()
 returns json language sql stable security definer set search_path to ''
as $function$
  select coalesce(json_object_agg(id, json_build_object('start', start, 'ende', ende, 'ranglisteEnde', rangliste_ende,
    'belohnungBis', belohnung_bis, 'testStart', test_start, 'ankuendigungAb', ankuendigung_ab)), '{}'::json)
  from public.idlechurch_events where zeiten_geaendert is not null;
$function$;
revoke all on function public.idlechurch_eventzeiten_lesen() from public;
grant execute on function public.idlechurch_eventzeiten_lesen() to anon, authenticated;

-- IP-Log: eigene Art für Admin-Fehlversuche
alter table public.idlechurch_ip_log drop constraint if exists idlechurch_ip_log_art_check;
alter table public.idlechurch_ip_log add constraint idlechurch_ip_log_art_check check (art = any (array['fehlversuch', 'registrierung',
  'feedback', 'diamant', 'nutzung', 'prestige_zeit', 'zurueckholen', 'admin_fehl']));

-- ---------- Login ----------
create or replace function public.idlechurch_admin_anmelden(p_benutzername text, p_passwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_ip text := public.idlechurch_ip_hash(); r json; v_konto uuid; v_token text;
begin
  if (select count(*) from public.idlechurch_ip_log where art = 'admin_fehl' and ip = v_ip and zeit > now() - interval '1 hour') >= 10 then
    return json_build_object('fehler', 'gesperrt');
  end if;
  r := public.idlechurch_anmelden(p_benutzername, p_passwort); -- gleiche Prüfung und Sperren wie im Spiel
  if r ->> 'token' is null then
    insert into public.idlechurch_ip_log (art, ip) values ('admin_fehl', v_ip);
    return json_build_object('fehler', case when r ->> 'fehler' = 'gesperrt' then 'gesperrt' else 'falsch' end);
  end if;
  delete from public.idlechurch_sitzungen where token_hash = encode(extensions.digest(r ->> 'token', 'sha256'), 'hex')
    returning konto_id into v_konto; -- keine Spiel-Sitzung aus dem Panel
  if v_konto is null or not exists (select 1 from public.idlechurch_admins where konto_id = v_konto) then
    insert into public.idlechurch_ip_log (art, ip) values ('admin_fehl', v_ip);
    return json_build_object('fehler', 'falsch');
  end if;
  if exists (select 1 from public.idlechurch_schalter where name = 'admin' and stufe = 'aus') then
    return json_build_object('fehler', 'notbremse');
  end if;
  delete from public.idlechurch_admin_sitzungen where erstellt < now() - interval '8 hours' or zuletzt < now() - interval '2 hours';
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.idlechurch_admin_sitzungen (token_hash, konto_id) values (encode(extensions.digest(v_token, 'sha256'), 'hex'), v_konto);
  delete from public.idlechurch_admin_sitzungen where konto_id = v_konto and token_hash in (
    select token_hash from public.idlechurch_admin_sitzungen where konto_id = v_konto order by erstellt desc offset 3);
  insert into public.idlechurch_admin_log (konto_id, aktion) values (v_konto, 'anmelden');
  return json_build_object('token', v_token, 'benutzername', r ->> 'benutzername');
end $function$;
revoke all on function public.idlechurch_admin_anmelden(text, text) from public;
grant execute on function public.idlechurch_admin_anmelden(text, text) to anon, authenticated;

create or replace function public.idlechurch_admin_konto(p_token text)
 returns uuid language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid;
begin
  if p_token is null or char_length(p_token) <> 64 then return null; end if;
  if exists (select 1 from public.idlechurch_schalter where name = 'admin' and stufe = 'aus') then return null; end if;
  update public.idlechurch_admin_sitzungen s set zuletzt = now()
    where s.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
      and s.erstellt > now() - interval '8 hours' and s.zuletzt > now() - interval '2 hours'
      and exists (select 1 from public.idlechurch_admins a where a.konto_id = s.konto_id)
    returning s.konto_id into v_konto;
  return v_konto;
end $function$;
revoke all on function public.idlechurch_admin_konto(text) from public, anon, authenticated;

create or replace function public.idlechurch_admin_abmelden(p_token text)
 returns json language sql security definer set search_path to ''
as $function$
  delete from public.idlechurch_admin_sitzungen where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  select json_build_object('ok', true);
$function$;
revoke all on function public.idlechurch_admin_abmelden(text) from public;
grant execute on function public.idlechurch_admin_abmelden(text) to anon, authenticated;

-- Spielstand eines Kontos setzen (Sicherung zurückholen / bearbeiten). Vorher Sicherung 'vor_admin'.
-- stand_zeit = jetzt + 2 Min.: auch ein gerade spielendes Gerät übernimmt den neuen Stand beim nächsten Abgleich (Vorschlag Claude).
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
    prestige_anker = v_prestige, prestige_anker_zeit = now() where id = p_konto;
  return v_zeit;
end $function$;
revoke all on function public.idlechurch_admin_stand_setzen(uuid, jsonb) from public, anon, authenticated;

-- ---------- Alle Admin-Aktionen ----------
-- Antwort immer JSON; Fehler: { fehler: 'sitzung' | 'unbekannt' | 'ungueltig' | 'nicht_gefunden' | … }
create or replace function public.idlechurch_admin(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_konto uuid; v_n integer; v_text text; v_r json; v_stand jsonb; v_zeit bigint; v_heute timestamptz;
  v_name text;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  v_heute := (date_trunc('day', now() at time zone 'Europe/Berlin')) at time zone 'Europe/Berlin';
  if d ? 'konto' then
    begin v_konto := (d ->> 'konto')::uuid; exception when others then return json_build_object('fehler', 'ungueltig'); end;
    if not exists (select 1 from public.idlechurch_konten where id = v_konto) then return json_build_object('fehler', 'nicht_gefunden'); end if;
  end if;

  -- ===== Lesen =====
  if p_aktion = 'dashboard' then
    return json_build_object(
      'konten', (select count(*) from public.idlechurch_konten),
      'aktiv_heute', (select count(*) from public.idlechurch_konten where aktualisiert >= v_heute),
      'aktiv_7', (select count(*) from public.idlechurch_konten where aktualisiert >= now() - interval '7 days'),
      'neu_7', (select count(*) from public.idlechurch_konten where erstellt >= now() - interval '7 days'),
      'feedback_offen', (select count(*) from public.idlechurch_feedback where not erledigt),
      'meldungen_offen', (select count(*) from public.idlechurch_meldungen where gesehen is null),
      'schalter_neu', (select count(*) from public.idlechurch_schalter where stufe = 'tester' and freigegeben is null),
      'ki', (select coalesce(json_agg(json_build_object('tag', tag, 'dollar', round(kosten_mikro / 1000000.0, 4), 'anfragen', anfragen) order by tag desc), '[]')
             from public.idlechurch_ki_budget where tag > (now() at time zone 'Europe/Berlin')::date - 7),
      'versionen', (select coalesce(json_agg(json_build_object('version', version, 'sitzungen', n) order by n desc), '[]') from (
             select version, sum(anzahl)::bigint n from public.idlechurch_nutzung_sitzungen where tag > (now() at time zone 'Europe/Berlin')::date - 3
             group by version) x),
      'tage', (select coalesce(json_agg(json_build_object('tag', tag, 'sitzungen', n, 'minuten', round(m)) order by tag), '[]') from (
             select tag, sum(anzahl)::bigint n, sum(sek_summe) / 60 m from public.idlechurch_nutzung_sitzungen
             where tag > (now() at time zone 'Europe/Berlin')::date - 14 group by tag) x),
      'top', (select coalesce(json_agg(json_build_object('id', id, 'name', benutzername, 'prestige', prestige) order by prestige desc), '[]') from (
             select id, benutzername, prestige from public.idlechurch_konten order by prestige desc limit 10) x),
      'feedback', (select coalesce(json_agg(json_build_object('id', f.id, 'art', f.art, 'text', f.text, 'name', k.benutzername, 'erstellt', f.erstellt) order by f.id desc), '[]')
             from (select * from public.idlechurch_feedback where not erledigt order by id desc limit 5) f left join public.idlechurch_konten k on k.id = f.konto_id));

  elsif p_aktion = 'schalter' then
    return (select coalesce(json_agg(json_build_object('name', name, 'stufe', stufe, 'notiz', notiz, 'beschreibung', beschreibung,
      'geaendert', geaendert, 'freigegeben', freigegeben, 'neu', stufe = 'tester' and freigegeben is null)
      order by (stufe = 'tester' and freigegeben is null) desc, name like 'event:%', name), '[]') from public.idlechurch_schalter);

  elsif p_aktion = 'feedback' then
    return (select coalesce(json_agg(json_build_object('id', f.id, 'art', f.art, 'text', f.text, 'version', f.version, 'geraet', f.geraet,
      'erstellt', f.erstellt, 'erledigt', f.erledigt, 'notiz', f.notiz, 'konto', f.konto_id, 'name', k.benutzername) order by f.id desc), '[]')
      from (select * from public.idlechurch_feedback x
            where (coalesce(d ->> 'status', 'offen') = 'alle' or x.erledigt = (d ->> 'status' = 'erledigt'))
              and (coalesce(d ->> 'art', '') = '' or x.art = d ->> 'art')
            order by x.id desc limit 300) f left join public.idlechurch_konten k on k.id = f.konto_id);

  elsif p_aktion = 'meldungen' then
    return (select coalesce(json_agg(json_build_object('id', m.id, 'name', k.benutzername, 'konto', m.konto_id, 'titel', m.titel, 'text', m.text,
      'knopf', m.knopf, 'bild', m.bild, 'segen', m.segen, 'karten', m.karten, 'booster', m.booster, 'frage', m.frage, 'antwort', m.antwort,
      'erstellt', m.erstellt, 'gesehen', m.gesehen) order by m.id desc), '[]')
      from (select * from public.idlechurch_meldungen order by id desc limit 300) m left join public.idlechurch_konten k on k.id = m.konto_id);

  elsif p_aktion = 'spieler_suchen' then
    v_text := lower(btrim(coalesce(d ->> 'suche', '')));
    return (select coalesce(json_agg(json_build_object('id', k.id, 'name', k.benutzername, 'prestige', k.prestige, 'aktualisiert', k.aktualisiert,
      'erstellt', k.erstellt, 'aus_rangliste', k.aus_rangliste, 'abzeichen', k.abzeichen,
      'tester', exists (select 1 from public.idlechurch_tester t where t.konto_id = k.id),
      'admin', exists (select 1 from public.idlechurch_admins a where a.konto_id = k.id))
      order by k.aktualisiert desc nulls last), '[]')
      from (select * from public.idlechurch_konten x where v_text = '' or strpos(lower(x.benutzername), v_text) > 0
            order by x.aktualisiert desc nulls last limit 100) k);

  elsif p_aktion = 'spieler' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    return (select json_build_object('id', k.id, 'name', k.benutzername, 'prestige', k.prestige, 'erstellt', k.erstellt, 'aktualisiert', k.aktualisiert,
      'stand_zeit', k.stand_zeit, 'aus_rangliste', k.aus_rangliste, 'abzeichen', k.abzeichen, 'gesperrt_bis', k.gesperrt_bis,
      'sperren_geraete', (select count(*) from public.idlechurch_anmelde_versuche v where v.konto_id = k.id and v.gesperrt_bis > now()),
      'geraete', (select count(*) from public.idlechurch_sitzungen s where s.konto_id = k.id),
      'tester', exists (select 1 from public.idlechurch_tester t where t.konto_id = k.id),
      'admin', exists (select 1 from public.idlechurch_admins a where a.konto_id = k.id),
      'segen', k.spielstand #> '{dauerhaft,segen}', 'version', k.spielstand #>> '{dauerhaft,version}',
      'karten', (select count(*) from jsonb_object_keys(case when jsonb_typeof(k.spielstand #> '{dauerhaft,mitarbeiter}') = 'object'
                  then k.spielstand #> '{dauerhaft,mitarbeiter}' else '{}'::jsonb end)),
      'sicherungen', (select coalesce(json_agg(json_build_object('id', s.id, 'grund', s.grund, 'erstellt', s.erstellt,
          'prestige', s.spielstand #> '{dauerhaft,prestige}', 'segen', s.spielstand #> '{dauerhaft,segen}') order by s.erstellt desc), '[]')
          from public.idlechurch_spielstand_sicherungen s where s.konto_id = k.id),
      'feedback', (select coalesce(json_agg(json_build_object('id', f.id, 'art', f.art, 'text', f.text, 'erstellt', f.erstellt, 'erledigt', f.erledigt) order by f.id desc), '[]')
          from public.idlechurch_feedback f where f.konto_id = k.id),
      'meldungen', (select coalesce(json_agg(json_build_object('id', m.id, 'titel', m.titel, 'erstellt', m.erstellt, 'gesehen', m.gesehen, 'antwort', m.antwort) order by m.id desc), '[]')
          from public.idlechurch_meldungen m where m.konto_id = k.id),
      'events', (select coalesce(json_agg(json_build_object('event', e.event_id, 'sterne', e.sterne, 'abgeholt', e.abgeholt)), '[]')
          from public.idlechurch_event_rangliste e where e.konto_id = k.id))
      from public.idlechurch_konten k where k.id = v_konto);

  elsif p_aktion = 'spielstand' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    if d ? 'sicherung' then
      return (select json_build_object('spielstand', s.spielstand, 'stand_zeit', s.stand_zeit) from public.idlechurch_spielstand_sicherungen s
        where s.id = (d ->> 'sicherung')::bigint and s.konto_id = v_konto);
    end if;
    return (select json_build_object('spielstand', spielstand, 'stand_zeit', stand_zeit) from public.idlechurch_konten where id = v_konto);

  elsif p_aktion = 'events' then
    return json_build_object(
      'events', (select coalesce(json_agg(json_build_object('id', e.id, 'start', e.start, 'ende', e.ende, 'rangliste_ende', e.rangliste_ende,
          'belohnung_bis', e.belohnung_bis, 'test_start', e.test_start, 'ankuendigung_ab', e.ankuendigung_ab, 'zeiten_geaendert', e.zeiten_geaendert,
          'teilnehmer', (select count(*) from public.idlechurch_event_rangliste r where r.event_id = e.id),
          'schalter', (select s.stufe from public.idlechurch_schalter s where s.name = 'event:' || e.id)) order by e.start desc), '[]')
          from public.idlechurch_events e),
      'tester', (select coalesce(json_agg(json_build_object('id', k.id, 'name', k.benutzername, 'seit', t.erstellt) order by k.benutzername), '[]')
          from public.idlechurch_tester t join public.idlechurch_konten k on k.id = t.konto_id),
      'eventzeiten', (select stufe from public.idlechurch_schalter where name = 'eventzeiten'));

  elsif p_aktion = 'event_rangliste' then
    return (select coalesce(json_agg(json_build_object('id', k.id, 'name', k.benutzername, 'sterne', r.sterne, 'abgeholt', r.abgeholt,
      'aus_rangliste', k.aus_rangliste) order by r.sterne desc), '[]')
      from public.idlechurch_event_rangliste r join public.idlechurch_konten k on k.id = r.konto_id where r.event_id = d ->> 'event');

  elsif p_aktion = 'log' then
    return (select coalesce(json_agg(json_build_object('id', l.id, 'aktion', l.aktion, 'ziel', l.ziel, 'daten', l.daten, 'zeit', l.zeit,
      'admin', k.benutzername) order by l.id desc), '[]')
      from (select * from public.idlechurch_admin_log order by id desc limit 300) l left join public.idlechurch_konten k on k.id = l.konto_id);
  end if;

  -- ===== Schreiben (alles ins Protokoll) =====
  if p_aktion = 'schalter_setzen' then
    if coalesce(d ->> 'stufe', '') not in ('an', 'aus', 'tester') or d ->> 'name' = 'admin' then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_schalter set stufe = d ->> 'stufe', geaendert = now(),
      freigegeben = case when d ->> 'stufe' = 'an' then coalesce(freigegeben, now()) else freigegeben end
      where name = d ->> 'name' returning name into v_text;
    if v_text is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  elsif p_aktion = 'schalter_anlegen' then
    if coalesce(d ->> 'name', '') !~ '^[a-z0-9:_-]{1,80}$' or d ->> 'name' = 'admin' or coalesce(d ->> 'stufe', '') not in ('an', 'aus', 'tester')
      or char_length(coalesce(d ->> 'beschreibung', '')) > 300 then return json_build_object('fehler', 'ungueltig'); end if;
    insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben)
      values (d ->> 'name', d ->> 'stufe', left(coalesce(d ->> 'notiz', ''), 120), coalesce(d ->> 'beschreibung', ''),
              case when d ->> 'stufe' = 'an' then now() end)
      on conflict (name) do nothing returning name into v_text;
    if v_text is null then return json_build_object('fehler', 'gibt_es_schon'); end if;

  elsif p_aktion = 'schalter_text' then
    if char_length(coalesce(d ->> 'beschreibung', '')) > 300 or char_length(coalesce(d ->> 'notiz', '')) > 120 then
      return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_schalter set beschreibung = coalesce(d ->> 'beschreibung', beschreibung), notiz = coalesce(d ->> 'notiz', notiz)
      where name = d ->> 'name' returning name into v_text;
    if v_text is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  elsif p_aktion = 'feedback_setzen' then
    if char_length(coalesce(d ->> 'notiz', '')) > 500 then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_feedback set erledigt = coalesce((d ->> 'erledigt')::boolean, erledigt), notiz = coalesce(d ->> 'notiz', notiz)
      where id = (d ->> 'id')::bigint returning id::text into v_text;
    if v_text is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  elsif p_aktion = 'meldung_senden' then
    -- an: 'alle' (jedes Konto) oder Liste konten [uuid]
    if char_length(coalesce(d ->> 'titel', '')) not between 1 and 80 or char_length(coalesce(d ->> 'text', '')) not between 1 and 600 then
      return json_build_object('fehler', 'ungueltig'); end if;
    begin
      with ziel as (
        select k.id from public.idlechurch_konten k
        where d ->> 'an' = 'alle' or (jsonb_typeof(d -> 'konten') = 'array' and k.id::text in (select jsonb_array_elements_text(d -> 'konten'))))
      insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, bild, segen, karten, booster, frage)
      select id, d ->> 'titel', d ->> 'text', coalesce(d ->> 'knopf', ''), coalesce(d ->> 'bild', ''),
        coalesce((d ->> 'segen')::integer, 0), coalesce(d -> 'karten', '[]'::jsonb), coalesce(d ->> 'booster', ''),
        coalesce((d ->> 'frage')::boolean, false)
      from ziel
      on conflict (konto_id, booster) where booster <> '' do nothing;
      get diagnostics v_n = row_count;
    exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
      return json_build_object('fehler', 'ungueltig');
    end;
    v_text := case when d ->> 'an' = 'alle' then 'alle' else coalesce(jsonb_array_length(d -> 'konten'), 0)::text || ' Konten' end;
    d := d || jsonb_build_object('verschickt', v_n);

  elsif p_aktion = 'meldung_loeschen' then
    delete from public.idlechurch_meldungen where id = (d ->> 'id')::bigint and gesehen is null returning id::text into v_text;
    if v_text is null then return json_build_object('fehler', 'schon_gesehen'); end if;

  elsif p_aktion = 'tester_setzen' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    if (d ->> 'an')::boolean then insert into public.idlechurch_tester (konto_id) values (v_konto) on conflict do nothing;
    else delete from public.idlechurch_tester where konto_id = v_konto; end if;

  elsif p_aktion = 'rangliste_setzen' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_konten set aus_rangliste = (d ->> 'aus')::boolean where id = v_konto;

  elsif p_aktion = 'abzeichen_setzen' then
    if v_konto is null or coalesce(d ->> 'abzeichen', '') !~ '^[A-Za-z0-9-]{0,20}$' then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_konten set abzeichen = nullif(d ->> 'abzeichen', '') where id = v_konto;

  elsif p_aktion = 'sperre_loesen' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    delete from public.idlechurch_anmelde_versuche where konto_id = v_konto;
    update public.idlechurch_konten set fehlversuche = 0, sperren = 0, gesperrt_bis = null where id = v_konto;

  elsif p_aktion = 'event_sterne_loeschen' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    delete from public.idlechurch_event_rangliste where konto_id = v_konto and event_id = d ->> 'event' returning event_id into v_text;
    if v_text is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  elsif p_aktion = 'sicherung_zurueckholen' then
    if v_konto is null then return json_build_object('fehler', 'ungueltig'); end if;
    select spielstand into v_stand from public.idlechurch_spielstand_sicherungen where id = (d ->> 'sicherung')::bigint and konto_id = v_konto;
    if v_stand is null or jsonb_typeof(v_stand) <> 'object' then return json_build_object('fehler', 'nicht_gefunden'); end if;
    v_zeit := public.idlechurch_admin_stand_setzen(v_konto, v_stand);

  elsif p_aktion = 'spielstand_setzen' then
    v_stand := d -> 'spielstand';
    if v_konto is null or v_stand is null or jsonb_typeof(v_stand) <> 'object' or jsonb_typeof(v_stand -> 'lauf') <> 'object'
      or jsonb_typeof(v_stand -> 'dauerhaft') <> 'object' or octet_length(v_stand::text) > 50000 then
      return json_build_object('fehler', 'ungueltig'); end if;
    v_zeit := public.idlechurch_admin_stand_setzen(v_konto, v_stand);
    d := d - 'spielstand' || jsonb_build_object('segen', v_stand #> '{dauerhaft,segen}', 'prestige', v_stand #> '{dauerhaft,prestige}');

  elsif p_aktion = 'konto_loeschen' then
    select benutzername into v_name from public.idlechurch_konten where id = v_konto;
    if v_konto is null or v_konto = v_admin or v_name is distinct from d ->> 'bestaetigung'
      or exists (select 1 from public.idlechurch_admins where konto_id = v_konto) then
      return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_diamant_versuche set konto_id = null where konto_id = v_konto;
    delete from public.idlechurch_ki_tage where konto_id = v_konto;
    delete from public.idlechurch_konten where id = v_konto;
    d := jsonb_build_object('name', v_name);

  elsif p_aktion = 'event_zeiten' then
    begin
      update public.idlechurch_events set start = (d ->> 'start')::timestamptz, ende = (d ->> 'ende')::timestamptz,
        rangliste_ende = (d ->> 'rangliste_ende')::timestamptz, belohnung_bis = (d ->> 'belohnung_bis')::timestamptz,
        test_start = nullif(d ->> 'test_start', '')::timestamptz, ankuendigung_ab = nullif(d ->> 'ankuendigung_ab', '')::timestamptz,
        zeiten_geaendert = now()
        where id = d ->> 'event' and (d ->> 'start')::timestamptz < (d ->> 'ende')::timestamptz
          and (d ->> 'rangliste_ende')::timestamptz > (d ->> 'start')::timestamptz
          and (d ->> 'belohnung_bis')::timestamptz >= (d ->> 'rangliste_ende')::timestamptz
        returning id into v_text;
    exception when others then return json_build_object('fehler', 'ungueltig');
    end;
    if v_text is null then return json_build_object('fehler', 'ungueltig'); end if;

  else
    return json_build_object('fehler', 'unbekannt');
  end if;

  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
    values (v_admin, p_aktion, coalesce(v_text, (select benutzername from public.idlechurch_konten where id = v_konto), d ->> 'name', ''), d);
  return json_build_object('ok', true, 'verschickt', v_n, 'stand_zeit', v_zeit);
end $function$;
revoke all on function public.idlechurch_admin(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin(text, text, jsonb) to anon, authenticated;
